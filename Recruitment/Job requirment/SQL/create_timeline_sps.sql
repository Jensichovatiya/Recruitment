-- =============================================
-- Author:      Antigravity
-- Description: Get all applications for a specific candidate
-- =============================================
CREATE PROCEDURE [dbo].[USP_Candidate_GetApplications]
    @CandidateId BIGINT
AS
BEGIN
    SET NOCOUNT ON;

    -- Fetches the high level application details
    SELECT 
        a.ApplicationId,
        a.CandidateId,
        a.JobId,
        j.JobTitle, -- Assuming JobTitle is in the Jobs table
        j.Location, -- Assuming Location is in the Jobs table
        j.Department, -- Assuming Department is in the Jobs table
        a.CurrentStage AS StageName,
        a.CurrentStageId AS StageId,
        a.AppliedDate,
        a.Status,
        a.Rating
    FROM [dbo].[Tracket_Job_Applications] a
    -- Join with whatever your main jobs table is named. I am guessing Tracket_Jobs.
    LEFT JOIN [dbo].[Tracket_Jobs] j ON a.JobId = j.JobId
    WHERE a.CandidateId = @CandidateId
      AND ISNULL(a.IsDeleted, 0) = 0
    ORDER BY a.AppliedDate DESC;
END
GO

-- =============================================
-- Author:      Antigravity
-- Description: Get timeline events for a specific application
-- =============================================
CREATE PROCEDURE [dbo].[USP_Candidate_GetApplicationTimeline]
    @ApplicationId BIGINT,
    @CandidateId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Security Check: Ensure the application actually belongs to this candidate
    IF NOT EXISTS (SELECT 1 FROM [dbo].[Tracket_Job_Applications] WHERE ApplicationId = @ApplicationId AND CandidateId = @CandidateId)
    BEGIN
        RETURN;
    END

    -- 1. Fetch Stage History (Pipeline History) for this application
    -- We assume you added ApplicationId to this table in the previous step
    SELECT 
        h.HistoryId AS EventId,
        h.StageId,
        -- Need to join with stages table to get the stage name if needed
        s.StageName,
        'StageChanged' AS EventType,
        'Moved to ' + ISNULL(s.StageName, 'Next Stage') AS EventTitle,
        h.Notes AS EventDescription,
        h.ProcessedBy AS PerformedBy,
        h.CreatedDate AS CreatedAt
    FROM [dbo].[Tracket_Candidate_Pipeline_History] h
    LEFT JOIN [dbo].[Tracket_Pipeline_Stages] s ON h.StageId = s.StageId
    WHERE h.ApplicationId = @ApplicationId

    UNION ALL

    -- 2. Fetch Activity Logs for this application
    -- Only fetch those marked as IsPublic = 1 (visible to candidate)
    SELECT 
        al.LogId AS EventId,
        -- If activity log doesn't have a StageId, you might have to map it or allow it to be NULL
        NULL AS StageId, 
        NULL AS StageName,
        al.ActivityTitle AS EventType, 
        al.ActivityTitle AS EventTitle,
        al.ActivityDescription AS EventDescription,
        al.PerformedBy,
        al.CreatedDate AS CreatedAt
    FROM [dbo].[Tracket_Candidate_ActivityLog] al
    WHERE al.ApplicationId = @ApplicationId
      AND ISNULL(al.IsPublic, 0) = 1

    ORDER BY CreatedAt DESC;

END
GO
