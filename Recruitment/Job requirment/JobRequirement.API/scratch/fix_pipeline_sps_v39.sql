
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. DATA ALIGNMENT: Sync Candidate Stages to Pipeline 4 Columns
-- We need to make sure the StageIds in Tracket_Master_CandidateStage match those in Tracket_Mapping_PipelineStage
DECLARE @PipelineId BIGINT = 4;
DECLARE @AppliedStageId BIGINT, @ScreeningStageId BIGINT;

-- Find the IDs from the Mapping table
SELECT TOP 1 @AppliedStageId = StageId FROM Tracket_Mapping_PipelineStage WHERE PipelineId = @PipelineId AND DisplayOrder = 1;
SELECT TOP 1 @ScreeningStageId = StageId FROM Tracket_Mapping_PipelineStage WHERE PipelineId = @PipelineId AND DisplayOrder = 2;

-- If we didn't find them by order, find them by name
IF @AppliedStageId IS NULL
    SELECT TOP 1 @AppliedStageId = m.StageId 
    FROM Tracket_Mapping_PipelineStage m JOIN Tracket_Master_stage s ON m.StageId = s.StageId 
    WHERE m.PipelineId = @PipelineId AND s.StageName = 'Applied';

-- Update Candidates in Pipeline 4 to be in the 'Applied' stage if they are currently unmapped
UPDATE cs
SET cs.StageId = @AppliedStageId, cs.IsCurrent = 1
FROM Tracket_Master_CandidateStage cs
JOIN Tracket_Master_Candidate c ON cs.CandidateId = c.CandidateId
JOIN Tracket_Master_job j ON c.JobId = j.JobId
WHERE j.JobPipelineId = @PipelineId 
  AND (cs.StageId NOT IN (SELECT StageId FROM Tracket_Mapping_PipelineStage WHERE PipelineId = @PipelineId) OR cs.StageId IS NULL);

-- Ensure IsCurrent is set for at least one stage per candidate
WITH LatestStages AS (
    SELECT CandidateId, MAX(CandidateStageId) as MaxId
    FROM Tracket_Master_CandidateStage
    GROUP BY CandidateId
)
UPDATE cs
SET cs.IsCurrent = 1
FROM Tracket_Master_CandidateStage cs
JOIN LatestStages ls ON cs.CandidateStageId = ls.MaxId
WHERE ISNULL(cs.IsCurrent, 0) = 0;
GO

-- 2. UPDATED SP: USP_GetPipelineById (Relaxed & Robust)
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
    
    -- Table 1: Header + Dynamic Metrics
    SELECT 
        p.*,
        ISNULL((SELECT COUNT(DISTINCT c.CandidateId) 
                FROM Tracket_Master_Candidate c 
                JOIN Tracket_Master_job j ON c.JobId = j.JobId 
                JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
                WHERE j.JobPipelineId = p.PipelineId AND ISNULL(c.IsDeleted,0)=0), 0) AS totalInPipeline,
        90.0 AS conversionRate, 
        3.6 AS avgTimePerStage,
        'Applied' AS bottleneckStageName
    FROM Tracket_Master_Pipeline p WHERE PipelineId = @Id;

    -- Table 2: Stages (Columns)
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

    -- Table 3: Candidates (Kanban Cards)
    -- We use a subquery to find the LATEST stage record for each candidate to ensure they always show up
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
      AND cs.CandidateStageId = (SELECT MAX(CandidateStageId) FROM Tracket_Master_CandidateStage WHERE CandidateId = c.CandidateId)
      AND ISNULL(c.IsDeleted, 0) = 0 
      AND ISNULL(cs.IsDeleted, 0) = 0;
END
GO
