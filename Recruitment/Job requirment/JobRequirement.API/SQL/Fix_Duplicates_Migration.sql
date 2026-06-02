USE [Job Recruitment]
GO
/****** Object:  StoredProcedure [dbo].[USP_GetAllPipelines]    Script Date: 5/27/2026 12:57:42 PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE OR ALTER PROCEDURE [dbo].[USP_GetAllPipelines]
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status Info
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Pipelines list
    SELECT DISTINCT
        p.PipelineId,
        p.Name           AS PipelineName,
        ISNULL(p.IsDefaultPipeline, 0) AS IsDefault,
        p.CreatedDate
    FROM Tracket_Master_Pipeline p
    WHERE ISNULL(p.IsDeleted, 0) = 0;

    -- Table 2: Stages mapped to pipelines
    SELECT
        m.PipelineId,
        s.StageId,
        ISNULL(s.StageName, '')        AS StageName,
        ISNULL(s.ColorCode, '#6b7280') AS ColorCode,
        ISNULL(m.DisplayOrder, 0)      AS OrderNo,
        ISNULL(m.SlaHours, 0)          AS SlaHours,
        ISNULL(m.AutoRejectDays, 0)    AS AutoRejectDays,
        ISNULL(m.RequireQuiz, 0)       AS RequireQuiz,
        m.QuizId,
        ISNULL(m.RequireInterview, 0)  AS RequireInterview,
        m.InterviewType,
        ISNULL(m.RequireApproval, 0)   AS RequireApproval,
        m.Approver,
        ISNULL(m.AutoEmail, 0)         AS AutoEmail,
        m.EmailTemplate
    FROM Tracket_Mapping_PipelineStage m
    JOIN Tracket_Master_stage s ON m.StageId = s.StageId
    WHERE ISNULL(m.IsDeleted, 0) = 0
    ORDER BY m.PipelineId, m.DisplayOrder;

    -- Table 3: Candidates list per stage with SLA alerts & Job title
    SELECT DISTINCT
        c.CandidateId,
        ISNULL(c.FirstName, '')   AS FirstName,
        ISNULL(c.LastName,  '')   AS LastName,
        ISNULL(c.FirstName, '') + ' ' + ISNULL(c.LastName, '') AS FullName,
        ISNULL(c.Email, '')       AS Email,
        ISNULL(c.Rating, 0)       AS Rating,
        cs.StageId,
        ISNULL(c.JobId, 0)        AS JobId,
        ISNULL(j.JobTitle, '')    AS JobTitle,
        ISNULL(j.JobTitle, '')    AS appliedFor,
        ISNULL(DATEDIFF(DAY, cs.CreatedDate, GETDATE()), 0) AS daysInStage,
        ISNULL(p.PipelineId, 0)   AS PipelineId,
        ISNULL(p.Name, '')        AS PipelineName,
        ISNULL(s.StageName, '')   AS StageName
    FROM Tracket_Master_Candidate c
    JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
    LEFT JOIN Tracket_Master_job       j  ON c.JobId = j.JobId
    LEFT JOIN Tracket_Master_Pipeline  p  ON j.JobPipelineId = p.PipelineId
    LEFT JOIN Tracket_Master_stage     s  ON cs.StageId = s.StageId
    WHERE cs.IsCurrent = 1
      AND ISNULL(c.IsDeleted, 0) = 0
      AND ISNULL(cs.IsDeleted, 0) = 0;
END;
GO
