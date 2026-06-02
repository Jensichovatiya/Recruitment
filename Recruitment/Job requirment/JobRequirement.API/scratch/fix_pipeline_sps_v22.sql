
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. SCHEMA UPDATE (Consistent with v21)
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'SlaHours')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [SlaHours] INT NULL;
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Mapping_PipelineStage]') AND name = 'AutoRejectDays')
    ALTER TABLE [dbo].[Tracket_Mapping_PipelineStage] ADD [AutoRejectDays] INT NULL;
-- ... (other columns already handled in v21)
GO

-- 2. Update USP_GetPipelineById: Now returns 4 tables (Status, Header, Stages, Candidates)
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
    SELECT s.StageId AS id, s.StageId AS stageId, s.StageName AS name, s.StageName AS stageName, s.ColorCode AS color, s.ColorCode AS colorCode, m.DisplayOrder AS [order], m.DisplayOrder AS orderIndex, m.SlaHours, m.AutoRejectDays, m.RequireQuiz, m.QuizId, m.RequireInterview, m.InterviewType, m.RequireApproval, m.Approver, m.AutoEmail, m.EmailTemplate,
           (SELECT COUNT(*) FROM Tracket_Master_CandidateStage cs JOIN Tracket_Master_Candidate c ON cs.CandidateId = c.CandidateId JOIN Tracket_Master_job j ON c.JobId = j.JobId WHERE cs.StageId = s.StageId AND j.JobPipelineId = @Id AND cs.IsCurrent = 1 AND ISNULL(cs.IsDeleted,0)=0) AS candidateCount
    FROM Tracket_Mapping_PipelineStage m JOIN Tracket_Master_stage s ON m.StageId = s.StageId
    WHERE m.PipelineId = @Id AND ISNULL(m.IsDeleted, 0) = 0 ORDER BY m.DisplayOrder;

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
        CAST(0 AS BIT) AS flagged -- Default for now
    FROM Tracket_Master_Candidate c
    JOIN Tracket_Master_job j ON c.JobId = j.JobId
    JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId AND cs.IsCurrent = 1
    WHERE j.JobPipelineId = @Id AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(cs.IsDeleted, 0) = 0;
END
GO

-- 3. Update USP_GetAllPipelines (Consistent with v21 + candidate counts)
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

    SELECT m.PipelineId, s.StageId AS id, s.StageId AS stageId, s.StageName AS name, s.StageName AS stageName, s.ColorCode AS color, s.ColorCode AS colorCode, m.DisplayOrder AS [order], m.DisplayOrder AS orderIndex, m.SlaHours, m.AutoRejectDays, m.RequireQuiz, m.QuizId, m.RequireInterview, m.InterviewType, m.RequireApproval, m.Approver, m.AutoEmail, m.EmailTemplate,
           (SELECT COUNT(*) FROM Tracket_Master_CandidateStage cs JOIN Tracket_Master_Candidate c ON cs.CandidateId = c.CandidateId JOIN Tracket_Master_job j ON c.JobId = j.JobId WHERE cs.StageId = s.StageId AND j.JobPipelineId = m.PipelineId AND cs.IsCurrent = 1 AND ISNULL(cs.IsDeleted,0)=0) AS candidateCount
    FROM Tracket_Mapping_PipelineStage m JOIN Tracket_Master_stage s ON m.StageId = s.StageId
    WHERE ISNULL(m.IsDeleted, 0) = 0 ORDER BY m.PipelineId, m.DisplayOrder;
END
GO
