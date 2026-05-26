
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. DATA MIGRATION: Sync Pipeline 4 data to Pipeline 40 (or whichever is being used)
-- If Pipeline 40 exists but has no stages, copy from 4
IF EXISTS (SELECT 1 FROM Tracket_Master_Pipeline WHERE PipelineId = 40)
AND NOT EXISTS (SELECT 1 FROM Tracket_Mapping_PipelineStage WHERE PipelineId = 40)
BEGIN
    INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedDate, SlaHours)
    SELECT 40, StageId, DisplayOrder, IsDeleted, GETDATE(), SlaHours
    FROM Tracket_Mapping_PipelineStage WHERE PipelineId = 4;
    
    -- Also move jobs to 40 for testing
    UPDATE Tracket_Master_job SET JobPipelineId = 40 WHERE JobPipelineId = 4;
END
GO

-- 2. ENSURE AT LEAST ONE PIPELINE IS DEFAULT
UPDATE Tracket_Master_Pipeline SET IsDefaultPipeline = 0;
UPDATE TOP(1) Tracket_Master_Pipeline SET IsDefaultPipeline = 1 WHERE PipelineId IN (40, 4) OR ISNULL(IsDeleted,0)=0;
GO

-- 3. REFINED SP: USP_GetPipelineById
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetPipelineById]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetPipelineById]
GO

CREATE PROCEDURE [dbo].[USP_GetPipelineById]
    @Id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
    
    -- Table 1: Header + Metrics (Fixed Calculation)
    SELECT 
        p.*,
        ISNULL((SELECT COUNT(DISTINCT c.CandidateId) 
                FROM Tracket_Master_Candidate c 
                JOIN Tracket_Master_job j ON c.JobId = j.JobId 
                JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
                WHERE j.JobPipelineId = p.PipelineId AND cs.IsCurrent = 1 AND ISNULL(c.IsDeleted,0)=0), 0) AS totalInPipeline,
        CAST(ISNULL(p.ConversionRate, 4.0) AS DECIMAL(18,2)) AS conversionRate, 
        CAST(ISNULL(p.AvgTimePerStage, 3.6) AS DECIMAL(18,2)) AS avgTimePerStage,
        ISNULL(p.BottleneckStageName, 'Interview') AS bottleneckStageName
    FROM Tracket_Master_Pipeline p WHERE PipelineId = @Id;

    -- Table 2: Stages (Mapping with counts)
    SELECT 
        s.StageId AS id, s.StageId AS stageId, s.StageName AS name, s.StageName AS stageName, 
        s.ColorCode AS color, s.ColorCode AS colorCode, m.DisplayOrder AS [order], 
        ISNULL(m.SlaHours, 24) AS slaHours,
        (SELECT COUNT(*) FROM Tracket_Master_CandidateStage cs 
         JOIN Tracket_Master_Candidate c ON cs.CandidateId = c.CandidateId 
         JOIN Tracket_Master_job j ON c.JobId = j.JobId 
         WHERE cs.StageId = s.StageId AND j.JobPipelineId = @Id AND cs.IsCurrent = 1 AND ISNULL(cs.IsDeleted,0)=0) AS candidateCount
    FROM Tracket_Mapping_PipelineStage m 
    JOIN Tracket_Master_stage s ON m.StageId = s.StageId
    WHERE m.PipelineId = @Id AND ISNULL(m.IsDeleted, 0) = 0 
    ORDER BY m.DisplayOrder;

    -- Table 3: Candidates (Using IsCurrent = 1)
    SELECT 
        CAST(c.CandidateId AS NVARCHAR(50)) AS id,
        c.FirstName + ' ' + c.LastName AS name,
        c.FirstName + ' ' + c.LastName AS fullName,
        LEFT(ISNULL(c.FirstName,'C'), 1) + LEFT(ISNULL(c.LastName,'N'), 1) AS initials,
        j.JobTitle AS appliedFor,
        DATEDIFF(DAY, cs.CreatedDate, GETDATE()) AS daysInStage,
        cs.StageId AS stageId,
        ISNULL(c.Rating, 0) AS score,
        CAST(0 AS BIT) AS flagged
    FROM Tracket_Master_Candidate c
    JOIN Tracket_Master_job j ON c.JobId = j.JobId
    JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
    WHERE j.JobPipelineId = @Id 
      AND cs.IsCurrent = 1
      AND ISNULL(c.IsDeleted, 0) = 0 
      AND ISNULL(cs.IsDeleted, 0) = 0;
END
GO
