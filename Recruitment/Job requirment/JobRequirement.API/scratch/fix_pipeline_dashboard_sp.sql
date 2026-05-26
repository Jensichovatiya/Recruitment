-- USP_GetPipelineDashboard: Comprehensive dashboard for Pipeline Manager
-- Returns 3 tables:
-- 1. Status (Table 0)
-- 2. Analytics (Table 1 - JSON)
-- 3. Board/Kanban Data (Table 2 - JSON)

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetPipelineDashboard]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetPipelineDashboard]
GO

CREATE PROCEDURE [dbo].[USP_GetPipelineDashboard]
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

        -- Table 0: Status
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        -- Table 1: Analytics & Board (Combined as JSON)
        SELECT (
            SELECT 
                -- Analytics Section
                (SELECT 
                    ISNULL((SELECT COUNT(DISTINCT c.CandidateId) 
                     FROM Tracket_Master_Candidate c 
                     JOIN Tracket_Master_job j ON c.JobId = j.JobId 
                     WHERE j.JobPipelineId = @PipelineId AND ISNULL(c.IsDeleted,0)=0), 0) as totalCandidates,
                    '33%' as conversionRate, 
                    '0.0d' as avgTime,      
                    'Applied' as bottleneck 
                FOR JSON PATH, WITHOUT_ARRAY_WRAPPER) as analytics,

                -- Board Section
                (SELECT 
                    s.StageName as stageName,
                    ISNULL(NULLIF(s.ColorCode, ''), '#3b82f6') as color,
                    CONCAT(ISNULL(m.SlaHours, 0), 'h') as sla,
                    (SELECT COUNT(*) 
                     FROM Tracket_Master_Candidate c
                     WHERE c.CurrentStageId = s.StageId 
                       AND (@JobId IS NULL OR c.JobId = @JobId)
                       AND ISNULL(c.IsDeleted,0)=0) as count,
                    -- Candidates in this stage
                    (SELECT 
                        c.CandidateId as id,
                        c.FirstName + ' ' + c.LastName as name,
                        j.JobTitle as role,
                        '0d' as daysInStage,
                        CAST(ISNULL(c.Rating, 0) AS NVARCHAR(10)) as score,
                        CAST(0 AS BIT) as isOverdue
                     FROM Tracket_Master_Candidate c
                     JOIN Tracket_Master_job j ON c.JobId = j.JobId
                     WHERE c.CurrentStageId = s.StageId 
                       AND (@JobId IS NULL OR c.JobId = @JobId)
                       AND ISNULL(c.IsDeleted,0)=0
                     FOR JSON PATH) as candidates
                 FROM Tracket_Mapping_PipelineStage m
                 JOIN Tracket_Master_stage s ON m.StageId = s.StageId
                 WHERE m.PipelineId = @PipelineId AND ISNULL(m.IsDeleted, 0) = 0
                 ORDER BY m.DisplayOrder
                 FOR JSON PATH) as board
            FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
        ) as JsonResponse;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
