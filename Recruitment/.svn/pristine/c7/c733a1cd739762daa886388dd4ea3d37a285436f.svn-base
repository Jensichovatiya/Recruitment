
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. ADD COLUMNS CAREFULLY (Using EXEC to avoid compilation errors if columns missing)
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'SlaHours')
    EXEC('ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [SlaHours] INT NULL DEFAULT 24');

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'AutoRejectDays')
    EXEC('ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [AutoRejectDays] INT NULL DEFAULT 30');

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'RequireQuiz')
    EXEC('ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [RequireQuiz] BIT NULL DEFAULT 0');

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'QuizId')
    EXEC('ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [QuizId] NVARCHAR(100) NULL');

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'RequireInterview')
    EXEC('ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [RequireInterview] BIT NULL DEFAULT 0');

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'InterviewType')
    EXEC('ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [InterviewType] NVARCHAR(100) NULL');

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'RequireApproval')
    EXEC('ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [RequireApproval] BIT NULL DEFAULT 0');

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'Approver')
    EXEC('ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [Approver] NVARCHAR(100) NULL');

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'AutoEmail')
    EXEC('ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [AutoEmail] BIT NULL DEFAULT 0');

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'EmailTemplate')
    EXEC('ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [EmailTemplate] NVARCHAR(100) NULL');
GO

-- 2. EMERGENCY FORCE REPAIR FOR PIPELINE 4
-- Clean up any broken mapping
DELETE FROM Tracket_Mapping_PipelineStage WHERE PipelineId = 4;

-- Ensure Master Stages exist
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Applied') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Applied', '#2196F3', 0);
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Screening') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Screening', '#FF9800', 0);
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Interview') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Interview', '#9C27B0', 0);
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Technical Round') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Technical Round', '#00BCD4', 0);
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Offer') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Offer', '#FF5722', 0);
IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Hired') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Hired', '#4CAF50', 0);

-- Insert Fresh Mapping for Pipeline 4
INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedDate, SlaHours)
SELECT 4, StageId, 1, 0, GETDATE(), 48 FROM Tracket_Master_stage WHERE StageName = 'Applied'
UNION ALL SELECT 4, StageId, 2, 0, GETDATE(), 72 FROM Tracket_Master_stage WHERE StageName = 'Screening'
UNION ALL SELECT 4, StageId, 3, 0, GETDATE(), 120 FROM Tracket_Master_stage WHERE StageName = 'Interview'
UNION ALL SELECT 4, StageId, 4, 0, GETDATE(), 96 FROM Tracket_Master_stage WHERE StageName = 'Technical Round'
UNION ALL SELECT 4, StageId, 5, 0, GETDATE(), 48 FROM Tracket_Master_stage WHERE StageName = 'Offer'
UNION ALL SELECT 4, StageId, 6, 0, GETDATE(), 0 FROM Tracket_Master_stage WHERE StageName = 'Hired';
GO

-- 3. UPDATED SP: USP_GetPipelineById
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetPipelineById]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetPipelineById]
GO

CREATE PROCEDURE [dbo].[USP_GetPipelineById]
    @Id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Pipeline details fetched' AS ResultMessage;
    
    -- Table 1: Header
    SELECT * FROM Tracket_Master_Pipeline WHERE PipelineId = @Id;

    -- Table 2: Stages
    SELECT 
        s.StageId AS id, 
        s.StageId AS stageId, 
        s.StageName AS name, 
        s.StageName AS stageName, 
        s.ColorCode AS color, 
        s.ColorCode AS colorCode, 
        m.DisplayOrder AS [order], 
        m.DisplayOrder AS orderIndex, 
        m.PipelineId AS pipelineId,
        ISNULL(m.SlaHours, 0) AS slaHours, 
        ISNULL(m.AutoRejectDays, 0) AS autoRejectDays, 
        ISNULL(m.RequireQuiz, 0) AS requireQuiz, 
        m.QuizId AS quizId, 
        ISNULL(m.RequireInterview, 0) AS requireInterview, 
        m.InterviewType AS interviewType, 
        ISNULL(m.RequireApproval, 0) AS requireApproval, 
        m.Approver AS approver, 
        ISNULL(m.AutoEmail, 0) AS autoEmail, 
        m.EmailTemplate AS emailTemplate,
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
        c.CandidateId AS candidateId,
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
    JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId AND cs.IsCurrent = 1
    WHERE j.JobPipelineId = @Id AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(cs.IsDeleted, 0) = 0;
END
GO

-- 4. UPDATED SP: USP_GetAllPipelines
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetAllPipelines]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetAllPipelines]
GO

CREATE PROCEDURE [dbo].[USP_GetAllPipelines]
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 200 AS ResultStatus, 'Pipelines fetched successfully' AS ResultMessage;
    
    SELECT *, 
           (SELECT COUNT(*) FROM Tracket_Master_job j WHERE j.JobPipelineId = p.PipelineId AND ISNULL(j.IsDeleted, 0) = 0) AS JobsCount
    FROM Tracket_Master_Pipeline p WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY CreatedDate DESC;

    SELECT 
        m.PipelineId AS pipelineId, 
        s.StageId AS id, 
        s.StageId AS stageId, 
        s.StageName AS name, 
        s.StageName AS stageName, 
        s.ColorCode AS color, 
        s.ColorCode AS colorCode, 
        m.DisplayOrder AS [order], 
        m.DisplayOrder AS orderIndex, 
        ISNULL(m.SlaHours, 0) AS slaHours, 
        ISNULL(m.AutoRejectDays, 0) AS autoRejectDays,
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
