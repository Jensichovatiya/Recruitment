
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. ENSURE SCHEMA (Advanced columns)
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'SlaHours')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [SlaHours] INT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'AutoRejectDays')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [AutoRejectDays] INT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'RequireQuiz')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [RequireQuiz] BIT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'QuizId')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [QuizId] NVARCHAR(100) NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'RequireInterview')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [RequireInterview] BIT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'InterviewType')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [InterviewType] NVARCHAR(100) NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'RequireApproval')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [RequireApproval] BIT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'Approver')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [Approver] NVARCHAR(100) NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'AutoEmail')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [AutoEmail] BIT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'EmailTemplate')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [EmailTemplate] NVARCHAR(100) NULL;
GO

-- 2. REPAIR: Seed default stages if any pipeline is empty
DECLARE @PID BIGINT;
DECLARE p_cursor CURSOR FOR SELECT PipelineId FROM Tracket_Master_Pipeline WHERE ISNULL(IsDeleted, 0) = 0;
OPEN p_cursor; FETCH NEXT FROM p_cursor INTO @PID;
WHILE @@FETCH_STATUS = 0
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Tracket_Mapping_PipelineStage WHERE PipelineId = @PID AND ISNULL(IsDeleted, 0) = 0)
    BEGIN
        -- Insert Default Stages for this empty pipeline
        DECLARE @S1 BIGINT, @S2 BIGINT, @S3 BIGINT, @S4 BIGINT, @S5 BIGINT, @S6 BIGINT;
        
        -- Ensure Master Stages exist
        IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Applied') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Applied', '#2196F3', 0);
        IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Screening') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Screening', '#FF9800', 0);
        IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Interview') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Interview', '#9C27B0', 0);
        IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Technical Round') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Technical Round', '#00BCD4', 0);
        IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Offer') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Offer', '#FF5722', 0);
        IF NOT EXISTS (SELECT 1 FROM Tracket_Master_stage WHERE StageName = 'Hired') INSERT INTO Tracket_Master_stage (StageName, ColorCode, IsDeleted) VALUES ('Hired', '#4CAF50', 0);

        SELECT @S1 = StageId FROM Tracket_Master_stage WHERE StageName = 'Applied';
        SELECT @S2 = StageId FROM Tracket_Master_stage WHERE StageName = 'Screening';
        SELECT @S3 = StageId FROM Tracket_Master_stage WHERE StageName = 'Interview';
        SELECT @S4 = StageId FROM Tracket_Master_stage WHERE StageName = 'Technical Round';
        SELECT @S5 = StageId FROM Tracket_Master_stage WHERE StageName = 'Offer';
        SELECT @S6 = StageId FROM Tracket_Master_stage WHERE StageName = 'Hired';

        INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedDate, SlaHours)
        VALUES 
        (@PID, @S1, 1, 0, GETDATE(), 24),
        (@PID, @S2, 2, 0, GETDATE(), 48),
        (@PID, @S3, 3, 0, GETDATE(), 120),
        (@PID, @S4, 4, 0, GETDATE(), 72),
        (@PID, @S5, 5, 0, GETDATE(), 24),
        (@PID, @S6, 6, 0, GETDATE(), 0);
    END
    FETCH NEXT FROM p_cursor INTO @PID;
END
CLOSE p_cursor; DEALLOCATE p_cursor;
GO

-- 3. UPDATED SP: USP_GetPipelineById (Now with Table 3 Candidates)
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

    -- Table 2: Stages (Aliased for maximum compatibility)
    SELECT 
        s.StageId AS id, 
        s.StageId AS stageId, 
        s.StageName AS name, 
        s.StageName AS stageName, 
        s.ColorCode AS color, 
        s.ColorCode AS colorCode, 
        m.DisplayOrder AS [order], 
        m.DisplayOrder AS orderIndex, 
        m.PipelineId,
        ISNULL(m.SlaHours, 0) AS slaHours, 
        ISNULL(m.AutoRejectDays, 0) AS autoRejectDays, 
        ISNULL(m.RequireQuiz, 0) AS requireQuiz, 
        m.QuizId, 
        ISNULL(m.RequireInterview, 0) AS requireInterview, 
        m.InterviewType, 
        ISNULL(m.RequireApproval, 0) AS requireApproval, 
        m.Approver, 
        ISNULL(m.AutoEmail, 0) AS autoEmail, 
        m.EmailTemplate,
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
        c.CandidateId AS id,
        c.CandidateId,
        c.FirstName + ' ' + c.LastName AS name,
        c.FirstName + ' ' + c.LastName AS fullName,
        LEFT(c.FirstName, 1) + LEFT(c.LastName, 1) AS initials,
        j.JobTitle AS appliedFor,
        DATEDIFF(DAY, cs.CreatedDate, GETDATE()) AS daysInStage,
        cs.StageId,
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
        m.PipelineId, 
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
