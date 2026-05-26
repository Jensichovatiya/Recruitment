
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. USP_GetAllPipelines
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetAllPipelines]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetAllPipelines]
GO

CREATE PROCEDURE [dbo].[USP_GetAllPipelines]
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Pipelines
    SELECT 
        p.*,
        ISNULL((SELECT COUNT(*) FROM Tracket_Master_job WHERE JobPipelineId = p.PipelineId), 0) AS jobsCount,
        ISNULL((SELECT COUNT(DISTINCT c.CandidateId) FROM Tracket_Master_Candidate c JOIN Tracket_Master_job j ON c.JobId = j.JobId WHERE j.JobPipelineId = p.PipelineId AND ISNULL(c.IsDeleted,0)=0), 0) AS totalInPipeline
    FROM Tracket_Master_Pipeline p
    WHERE ISNULL(p.IsDeleted, 0) = 0;

    -- Table 2: All Stages for all pipelines
    SELECT 
        m.PipelineId, s.StageId, s.StageName, s.ColorCode, m.DisplayOrder, m.SlaHours,
        (SELECT COUNT(*) FROM Tracket_Master_CandidateStage cs 
         JOIN Tracket_Master_Candidate c ON cs.CandidateId = c.CandidateId 
         JOIN Tracket_Master_job j ON c.JobId = j.JobId 
         WHERE cs.StageId = s.StageId AND j.JobPipelineId = m.PipelineId AND cs.IsCurrent = 1 AND ISNULL(cs.IsDeleted,0)=0) AS candidateCount
    FROM Tracket_Mapping_PipelineStage m
    JOIN Tracket_Master_stage s ON m.StageId = s.StageId
    WHERE ISNULL(m.IsDeleted, 0) = 0
    ORDER BY m.PipelineId, m.DisplayOrder;
END
GO

-- 2. USP_GetPipelineById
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

    -- Table 1: Pipeline Header
    SELECT 
        p.*,
        ISNULL((SELECT COUNT(*) FROM Tracket_Master_job WHERE JobPipelineId = p.PipelineId), 0) AS jobsCount,
        ISNULL((SELECT COUNT(DISTINCT c.CandidateId) FROM Tracket_Master_Candidate c JOIN Tracket_Master_job j ON c.JobId = j.JobId WHERE j.JobPipelineId = p.PipelineId AND ISNULL(c.IsDeleted,0)=0), 0) AS totalInPipeline,
        90.0 AS conversionRate, 3.6 AS avgTimePerStage, 'Interview' AS bottleneckStageName
    FROM Tracket_Master_Pipeline p
    WHERE p.PipelineId = @Id;

    -- Table 2: Stages
    SELECT 
        s.StageId AS id, s.StageId AS stageId, m.PipelineId, s.StageName AS name, s.StageName AS stageName, 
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

    -- Table 3: Candidates
    SELECT 
        CAST(c.CandidateId AS NVARCHAR(50)) AS id,
        c.FirstName + ' ' + c.LastName AS name,
        c.FirstName + ' ' + c.LastName AS fullName,
        LEFT(c.FirstName, 1) + LEFT(c.LastName, 1) AS initials,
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
      AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(cs.IsDeleted, 0) = 0;
END
GO
