-- Since candidates can apply to multiple jobs, the Activity Log and Pipeline History
-- need to be linked to the ApplicationId, not just the CandidateId.

-- 1. Add ApplicationId to Pipeline History
ALTER TABLE [dbo].[Tracket_Candidate_Pipeline_History]
ADD [ApplicationId] BIGINT NULL;

-- Add a foreign key if appropriate
-- ALTER TABLE [dbo].[Tracket_Candidate_Pipeline_History]
-- ADD CONSTRAINT FK_PipelineHistory_Application FOREIGN KEY (ApplicationId) REFERENCES [dbo].[Tracket_Job_Applications](ApplicationId);


-- 2. Add ApplicationId to Activity Log
ALTER TABLE [dbo].[Tracket_Candidate_ActivityLog]
ADD [ApplicationId] BIGINT NULL;

-- 3. Add IsPublic flag to Activity Log so we know which logs candidates can see
ALTER TABLE [dbo].[Tracket_Candidate_ActivityLog]
ADD [IsPublic] BIT DEFAULT 0;

-- Add a foreign key if appropriate
-- ALTER TABLE [dbo].[Tracket_Candidate_ActivityLog]
-- ADD CONSTRAINT FK_ActivityLog_Application FOREIGN KEY (ApplicationId) REFERENCES [dbo].[Tracket_Job_Applications](ApplicationId);

-- Note: You may need to run an UPDATE statement to backfill ApplicationId 
-- for existing records if candidates previously only had one job application.
-- UPDATE [dbo].[Tracket_Candidate_Pipeline_History] SET ApplicationId = (SELECT TOP 1 ApplicationId FROM [dbo].[Tracket_Job_Applications] WHERE CandidateId = [dbo].[Tracket_Candidate_Pipeline_History].CandidateId);
-- UPDATE [dbo].[Tracket_Candidate_ActivityLog] SET ApplicationId = (SELECT TOP 1 ApplicationId FROM [dbo].[Tracket_Job_Applications] WHERE CandidateId = [dbo].[Tracket_Candidate_ActivityLog].CandidateId);
