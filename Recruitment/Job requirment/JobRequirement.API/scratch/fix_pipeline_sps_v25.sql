
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. Ensure columns exist to prevent mapping errors
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Pipeline]') AND name = 'DefaultSlaHours')
    ALTER TABLE [dbo].[Tracket_Master_Pipeline] ADD [DefaultSlaHours] INT NULL DEFAULT 24;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Pipeline]') AND name = 'AutoRejectAfterDays')
    ALTER TABLE [dbo].[Tracket_Master_Pipeline] ADD [AutoRejectAfterDays] INT NULL DEFAULT 30;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Pipeline]') AND name = 'EnableSlaAlerts')
    ALTER TABLE [dbo].[Tracket_Master_Pipeline] ADD [EnableSlaAlerts] BIT NULL DEFAULT 1;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Pipeline]') AND name = 'EnableAutoReject')
    ALTER TABLE [dbo].[Tracket_Master_Pipeline] ADD [EnableAutoReject] BIT NULL DEFAULT 0;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Pipeline]') AND name = 'EmailOnStageChange')
    ALTER TABLE [dbo].[Tracket_Master_Pipeline] ADD [EmailOnStageChange] BIT NULL DEFAULT 1;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_Pipeline]') AND name = 'NotifyHiringManager')
    ALTER TABLE [dbo].[Tracket_Master_Pipeline] ADD [NotifyHiringManager] BIT NULL DEFAULT 1;
GO

-- 2. Repair empty stages for default pipeline
DECLARE @DefID BIGINT;
SELECT TOP 1 @DefID = PipelineId FROM Tracket_Master_Pipeline WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY IsDefaultPipeline DESC;

IF @DefID IS NOT NULL AND NOT EXISTS (SELECT 1 FROM Tracket_Mapping_PipelineStage WHERE PipelineId = @DefID AND ISNULL(IsDeleted,0)=0)
BEGIN
    INSERT INTO Tracket_Mapping_PipelineStage (PipelineId, StageId, DisplayOrder, IsDeleted, CreatedDate, SlaHours)
    SELECT @DefID, StageId, ROW_NUMBER() OVER(ORDER BY StageId), 0, GETDATE(), 48
    FROM Tracket_Master_stage WHERE StageName IN ('Applied', 'Screening', 'Interview', 'Technical Round', 'Offer', 'Hired');
END
GO

-- 3. CRASH-PROOF USP_GetAllPipelines
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetAllPipelines]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetAllPipelines]
GO

CREATE PROCEDURE [dbo].[USP_GetAllPipelines]
AS
BEGIN
    SET NOCOUNT ON;
    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Pipelines fetched successfully' AS ResultMessage;
    
    -- Table 1: Pipelines
    SELECT 
        PipelineId, 
        Name, 
        Description, 
        CAST(ISNULL(IsDefaultPipeline, 0) AS BIT) AS isDefaultPipeline,
        ISNULL(DefaultSlaHours, 24) AS defaultSlaHours,
        ISNULL(AutoRejectAfterDays, 30) AS autoRejectAfterDays,
        CAST(ISNULL(EnableSlaAlerts, 0) AS BIT) AS enableSlaAlerts,
        CAST(ISNULL(EnableAutoReject, 0) AS BIT) AS enableAutoReject,
        CAST(ISNULL(EmailOnStageChange, 0) AS BIT) AS emailOnStageChange,
        CAST(ISNULL(NotifyHiringManager, 0) AS BIT) AS notifyHiringManager,
        (SELECT COUNT(*) FROM Tracket_Master_job j WHERE j.JobPipelineId = p.PipelineId AND ISNULL(j.IsDeleted, 0) = 0) AS jobsCount,
        IsDeleted,
        CreatedBy,
        CreatedDate
    FROM Tracket_Master_Pipeline p 
    WHERE ISNULL(IsDeleted, 0) = 0 
    ORDER BY CreatedDate DESC;

    -- Table 2: All Stages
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

-- 4. CRASH-PROOF USP_GetPipelineById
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
    SELECT 
        PipelineId, 
        Name, 
        Description, 
        CAST(ISNULL(IsDefaultPipeline, 0) AS BIT) AS isDefaultPipeline,
        ISNULL(DefaultSlaHours, 24) AS defaultSlaHours,
        ISNULL(AutoRejectAfterDays, 30) AS autoRejectAfterDays,
        CAST(ISNULL(EnableSlaAlerts, 0) AS BIT) AS enableSlaAlerts,
        CAST(ISNULL(EnableAutoReject, 0) AS BIT) AS enableAutoReject,
        CAST(ISNULL(EmailOnStageChange, 0) AS BIT) AS emailOnStageChange,
        CAST(ISNULL(NotifyHiringManager, 0) AS BIT) AS notifyHiringManager,
        IsDeleted,
        CreatedBy,
        CreatedDate
    FROM Tracket_Master_Pipeline WHERE PipelineId = @Id;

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
