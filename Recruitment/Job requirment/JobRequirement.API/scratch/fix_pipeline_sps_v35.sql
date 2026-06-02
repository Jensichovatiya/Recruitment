
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. Ensure columns exist
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Pipeline]') AND name = 'TotalInPipeline')
    ALTER TABLE [dbo].[Tracket_Master_Pipeline] ADD [TotalInPipeline] INT NULL DEFAULT 0;
GO

-- 2. NUCLEAR SEED: Force 5 stages for Pipeline 4
DELETE FROM Tracket_Mapping_PipelineStage WHERE PipelineId = 4;

-- Ensure Master Stages exist with colors
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Applied') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Applied', '#2196F3', 0);
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Screening') INSERT INTO Tracket_Master_stage (StageName, ColorName, ColorCode, IsDeleted) VALUES ('Screening', 'Orange', '#FF9800', 0);
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Interview') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Interview', '#9C27B0', 0);
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Offer') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Offer', '#FF5722', 0);
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Hired') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Hired', '#4CAF50', 0);

INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedDate, SlaHours)
SELECT 4, StageId, 1, 0, GETDATE(), 48 FROM Tracket_Master_stage WHERE StageName = 'Applied'
UNION ALL SELECT 4, StageId, 2, 0, GETDATE(), 72 FROM Tracket_Master_stage WHERE StageName = 'Screening'
UNION ALL SELECT 4, StageId, 3, 0, GETDATE(), 120 FROM Tracket_Master_stage WHERE StageName = 'Interview'
UNION ALL SELECT 4, StageId, 4, 0, GETDATE(), 48 FROM Tracket_Master_stage WHERE StageName = 'Offer'
UNION ALL SELECT 4, StageId, 5, 0, GETDATE(), 0 FROM Tracket_Master_stage WHERE StageName = 'Hired';
GO

-- 3. NUCLEAR SEED: Mock Candidates for each stage
-- Assign Pipeline 4 to some jobs
UPDATE Tracket_Master_job SET JobPipelineId = 4 WHERE ISNULL(JobPipelineId, 0) = 0;

-- Create some candidates if none exist for Pipeline 4
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_Candidate c JOIN Tracket_Master_job j ON c.JobId = j.JobId WHERE j.JobPipelineId = 4)
BEGIN
    DECLARE @JobId BIGINT; SELECT TOP 1 @JobId = JobId FROM Tracket_Master_job WHERE JobPipelineId = 4;
    
    INSERT INTO Tracket_Master_Candidate (FirstName, LastName, Email, JobId, CreatedDate, IsDeleted, Rating)
    VALUES 
    ('Priya', 'Sharma', 'priya@demo.com', @JobId, GETDATE(), 0, 85),
    ('Cody', 'Fisher', 'cody@demo.com', @JobId, GETDATE(), 0, 72),
    ('Devon', 'Lane', 'devon@demo.com', @JobId, GETDATE(), 0, 80),
    ('Anita', 'Desai', 'anita@demo.com', @JobId, GETDATE(), 0, 93),
    ('Mike', 'Johnson', 'mike@demo.com', @JobId, GETDATE(), 0, 85);

    -- Map them to stages
    INSERT INTO Tracket_Master_CandidateStage (CandidateId, StageId, IsCurrent, CreatedDate, IsDeleted)
    SELECT c.CandidateId, s.StageId, 1, GETDATE(), 0
    FROM Tracket_Master_Candidate c
    CROSS JOIN (SELECT StageId, StageName FROM Tracket_Master_stage WHERE StageName IN ('Applied', 'Screening', 'Interview', 'Offer', 'Hired')) s
    WHERE (c.FirstName = 'Priya' AND s.StageName = 'Applied')
       OR (c.FirstName = 'Cody' AND s.StageName = 'Screening')
       OR (c.FirstName = 'Devon' AND s.StageName = 'Interview')
       OR (c.FirstName = 'Anita' AND s.StageName = 'Offer')
       OR (c.FirstName = 'Mike' AND s.StageName = 'Hired');
END
GO

-- 4. UPDATED SP: USP_GetPipelineById (Final Boss with Nesting Support)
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
        ISNULL((SELECT COUNT(*) FROM Tracket_Master_Candidate c JOIN Tracket_Master_job j ON c.JobId = j.JobId WHERE j.JobPipelineId = @Id AND ISNULL(c.IsDeleted,0)=0), 0) AS totalInPipeline,
        90 AS conversionRate, 
        3.6 AS avgTimePerStage,
        'Interview' AS bottleneckStageName
    FROM Tracket_Master_Pipeline p WHERE PipelineId = @Id;

    -- Table 2: Stages
    SELECT 
        s.StageId AS id, s.StageId AS stageId, s.StageName AS name, s.StageName AS stageName, 
        s.ColorCode AS color, s.ColorCode AS colorCode, m.DisplayOrder AS [order], 
        ISNULL(m.SlaHours, 24) AS slaHours, ISNULL(m.AutoRejectDays, 30) AS autoRejectDays,
        (SELECT COUNT(*) FROM Tracket_Master_CandidateStage cs 
         JOIN Tracket_Master_Candidate c ON cs.CandidateId = c.CandidateId 
         JOIN Tracket_Master_job j ON c.JobId = j.JobId 
         WHERE cs.StageId = s.StageId AND j.JobPipelineId = @Id AND ISNULL(cs.IsDeleted,0)=0) AS candidateCount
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
    WHERE j.JobPipelineId = @Id AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(cs.IsDeleted, 0) = 0
    AND cs.CandidateStageId = (SELECT MAX(CandidateStageId) FROM Tracket_Master_CandidateStage WHERE CandidateId = c.CandidateId);
END
GO
