create or ALTER PROCEDURE [dbo].[USP_GetPipelineDashboard]
    @PipelineId BIGINT = NULL,
    @JobId BIGINT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET QUOTED_IDENTIFIER ON;
    SET ANSI_NULLS ON;

    BEGIN TRY
        -- 1. Identify the correct PipelineId
        IF @JobId IS NOT NULL
        BEGIN
            SELECT @PipelineId = JobPipelineId FROM Tracket_Master_job WHERE JobId = @JobId;
        END

        IF @PipelineId IS NULL
        BEGIN
            -- Fallback to default pipeline
            SELECT @PipelineId = PipelineId FROM Tracket_Master_Pipeline WHERE IsDefaultPipeline = 1 AND ISNULL(IsDeleted, 0) = 0;
            
            -- If no default, pick any active one
            IF @PipelineId IS NULL
                SELECT TOP 1 @PipelineId = PipelineId FROM Tracket_Master_Pipeline WHERE ISNULL(IsDeleted, 0) = 0;
        END

        -- Calculate dynamic metrics
        DECLARE @TotalCandidates INT;
        SELECT @TotalCandidates = COUNT(DISTINCT c.CandidateId) 
        FROM Tracket_Master_Candidate c 
        JOIN Tracket_Master_job j ON c.JobId = j.JobId 
        WHERE j.JobPipelineId = @PipelineId AND ISNULL(c.IsDeleted, 0) = 0;

        DECLARE @HiredCandidates INT;
        SELECT @HiredCandidates = COUNT(DISTINCT c.CandidateId) 
        FROM Tracket_Master_Candidate c 
        JOIN Tracket_Master_job j ON c.JobId = j.JobId 
        JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
        WHERE j.JobPipelineId = @PipelineId 
          AND cs.StageId = 9 -- Hired StageId
          AND ISNULL(c.IsDeleted, 0) = 0 
          AND ISNULL(cs.IsDeleted, 0) = 0;

        DECLARE @ConversionRate NVARCHAR(10);
        IF @TotalCandidates > 0
            SET @ConversionRate = CAST(CAST(ROUND((@HiredCandidates * 100.0 / @TotalCandidates), 0) AS INT) AS NVARCHAR(10)) + '%';
        ELSE
            SET @ConversionRate = '0%';

        DECLARE @AvgTimeInStage DECIMAL(10,2);
        SELECT @AvgTimeInStage = AVG(CAST(DATEDIFF(DAY, cs.CreatedDate, ISNULL(cs.UpdatedDate, GETDATE())) AS DECIMAL(10,2)))
        FROM Tracket_Master_CandidateStage cs
        JOIN Tracket_Master_Candidate c ON cs.CandidateId = c.CandidateId
        JOIN Tracket_Master_job j ON c.JobId = j.JobId
        WHERE j.JobPipelineId = @PipelineId 
          AND ISNULL(cs.IsDeleted, 0) = 0 
          AND ISNULL(c.IsDeleted, 0) = 0;

        DECLARE @AvgTimeStr NVARCHAR(20);
        SET @AvgTimeStr = FORMAT(ISNULL(@AvgTimeInStage, 0.0), '0.0') + 'd';

        DECLARE @Bottleneck NVARCHAR(100);
        SELECT TOP 1 @Bottleneck = s.StageName
        FROM Tracket_Mapping_PipelineStage m
        JOIN Tracket_Master_stage s ON m.StageId = s.StageId
        OUTER APPLY (
            SELECT AVG(CAST(DATEDIFF(DAY, cs.CreatedDate, ISNULL(cs.UpdatedDate, GETDATE())) AS DECIMAL(10,2))) as avg_time
            FROM Tracket_Master_CandidateStage cs
            JOIN Tracket_Master_Candidate c ON cs.CandidateId = c.CandidateId
            JOIN Tracket_Master_job j ON c.JobId = j.JobId
            WHERE cs.StageId = s.StageId 
              AND j.JobPipelineId = @PipelineId 
              AND ISNULL(cs.IsDeleted, 0) = 0 
              AND ISNULL(c.IsDeleted, 0) = 0
        ) as stats
        WHERE m.PipelineId = @PipelineId AND ISNULL(m.IsDeleted, 0) = 0
        ORDER BY stats.avg_time DESC, m.DisplayOrder DESC;

        SET @Bottleneck = ISNULL(@Bottleneck, 'None');

        -- Table 0: Status
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        -- Table 1: Analytics & Board (Combined as JSON)
        SELECT (
            SELECT 
                -- Analytics Section
                JSON_QUERY((SELECT 
                    @TotalCandidates as totalCandidates,
                    @ConversionRate as conversionRate, 
                    @AvgTimeStr as avgTime,      
                    @Bottleneck as bottleneck 
                FOR JSON PATH), '$[0]') as analytics,

                -- Board Section
                JSON_QUERY((SELECT 
                    s.StageName as stageName,
                    ISNULL(NULLIF(s.ColorCode, ''), '#3b82f6') as color,
                    CONCAT(ISNULL(m.SlaHours, 0), 'h') as sla,
                    (SELECT COUNT(*) 
                     FROM Tracket_Master_Candidate c
                     JOIN Tracket_Master_job j ON c.JobId = j.JobId
                     WHERE c.CurrentStageId = s.StageId 
                       AND j.JobPipelineId = @PipelineId
                       AND (@JobId IS NULL OR c.JobId = @JobId)
                       AND ISNULL(c.IsDeleted,0)=0) as count,
                    -- Candidates in this stage
                    JSON_QUERY((SELECT 
                        c.CandidateId as id,
                        c.FirstName + ' ' + c.LastName as name,
                        j.JobTitle as role,
                        -- Calculate real days in stage
                        CONCAT(ISNULL((
                            SELECT TOP 1 DATEDIFF(DAY, cs.CreatedDate, GETDATE())
                            FROM Tracket_Master_CandidateStage cs
                            WHERE cs.CandidateId = c.CandidateId 
                              AND cs.StageId = s.StageId 
                              AND cs.IsCurrent = 1 
                              AND ISNULL(cs.IsDeleted, 0) = 0
                            ORDER BY cs.CandidateStageId DESC
                        ), 0), 'd') as daysInStage,
                        CAST(ISNULL(c.Rating, 0) AS NVARCHAR(10)) as score,
                        -- Calculate isOverdue
                        CAST(CASE WHEN (
                            SELECT TOP 1 DATEDIFF(HOUR, cs.CreatedDate, GETDATE())
                            FROM Tracket_Master_CandidateStage cs
                            WHERE cs.CandidateId = c.CandidateId 
                              AND cs.StageId = s.StageId 
                              AND cs.IsCurrent = 1 
                              AND ISNULL(cs.IsDeleted, 0) = 0
                            ORDER BY cs.CandidateStageId DESC
                        ) > m.SlaHours AND ISNULL(m.SlaHours, 0) > 0 THEN 1 ELSE 0 END AS BIT) as isOverdue
                     FROM Tracket_Master_Candidate c
                     JOIN Tracket_Master_job j ON c.JobId = j.JobId
                     WHERE c.CurrentStageId = s.StageId 
                       AND j.JobPipelineId = @PipelineId
                       AND (@JobId IS NULL OR c.JobId = @JobId)
                       AND ISNULL(c.IsDeleted,0)=0
                     FOR JSON PATH)) as candidates
                 FROM Tracket_Mapping_PipelineStage m
                 JOIN Tracket_Master_stage s ON m.StageId = s.StageId
                 WHERE m.PipelineId = @PipelineId AND ISNULL(m.IsDeleted, 0) = 0
                 ORDER BY m.DisplayOrder
                 FOR JSON PATH)) as board
            FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
        ) as JsonResponse;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END;
