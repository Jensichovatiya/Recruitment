-- =============================================
-- Migration: Create Unified Timeline Procedures
-- =============================================

-- 1. USP_GetJobTimeline
CREATE OR ALTER PROCEDURE [dbo].[USP_GetJobTimeline]  
    @JobId NVARCHAR(100),
    @PageNumber INT = 1,
    @PageSize INT = 5
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualJobId BIGINT;
        SELECT @ActualJobId = JobId FROM Tracket_Master_job 
        WHERE (TRY_CAST(@JobId AS UNIQUEIDENTIFIER) IS NOT NULL AND Guid = TRY_CAST(@JobId AS UNIQUEIDENTIFIER))
           OR CAST(JobId AS NVARCHAR(100)) = @JobId;

        -- Create a temporary table to collect all data
        DECLARE @Timeline TABLE (
            Type NVARCHAR(50),
            Title NVARCHAR(200),
            Content NVARCHAR(MAX),
            CreatedDate NVARCHAR(50),
            UserName NVARCHAR(200),
            CandidateId BIGINT,
            CandidateName NVARCHAR(200),
            InterviewerName NVARCHAR(200),
            Location NVARCHAR(MAX),
            EventStatus NVARCHAR(50),
            EventDate NVARCHAR(50),
            EventTime NVARCHAR(50),
            Color NVARCHAR(20),
            ExtraDetails NVARCHAR(MAX),
            SortDate DATETIME
        );

        -- 1. Candidate Applied
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, Color, SortDate)
        SELECT 
            'candidate_applied', 'Candidate Applied', 
            'Applied to position',
            CONVERT(NVARCHAR(30), c.CreatedDate, 126),
            'System', c.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            '#10B981', c.CreatedDate
        FROM Tracket_Master_Candidate c
        WHERE c.JobId = @ActualJobId AND ISNULL(c.IsDeleted, 0) = 0;

        -- 2. Candidate Stage Changes & Offers (Hiring History)
        -- Dynamically map 'Offer' stage movements as timeline offer events
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, EventStatus, Color, ExtraDetails, SortDate)
        SELECT 
            CASE WHEN s.StageName = 'Offer' THEN 'offer' ELSE 'stage_change' END,
            CASE WHEN s.StageName = 'Offer' THEN 'Offer Stage' ELSE 'Moved to ' + s.StageName END, 
            CASE WHEN s.StageName = 'Offer' THEN 'Offer Details - Salary: ' + ISNULL(o.SalaryPackage, 'N/A') + ', Joining Date: ' + ISNULL(CONVERT(NVARCHAR(10), o.JoiningDate, 120), 'N/A') + ', Client: ' + ISNULL(o.ClientName, 'N/A') + ' | Notes: ' + ISNULL(h.Notes, '') ELSE h.Notes END,
            CONVERT(NVARCHAR(30), h.CreatedDate, 126),
            h.ProcessedBy, h.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            CASE WHEN s.StageName = 'Offer' THEN ISNULL(o.Status, 'Sent') ELSE 'Completed' END,
            CASE WHEN s.StageName = 'Offer' THEN '#10B981' ELSE '#8B5CF6' END, 
            CASE WHEN s.StageName = 'Offer' THEN '{"salaryPackage":"' + ISNULL(o.SalaryPackage,'') + '","joiningDate":"' + ISNULL(CONVERT(NVARCHAR(10), o.JoiningDate, 120),'') + '","expirationDate":"' + ISNULL(CONVERT(NVARCHAR(10), o.ExpirationDate, 120),'') + '","clientName":"' + ISNULL(o.ClientName,'') + '","status":"' + ISNULL(o.Status,'') + '"}' ELSE NULL END,
            h.CreatedDate
        FROM Tracket_Candidate_Pipeline_History h
        JOIN Tracket_Master_stage s ON h.StageId = s.StageId
        JOIN Tracket_Master_Candidate c ON h.CandidateId = c.CandidateId
        LEFT JOIN (
            SELECT *, ROW_NUMBER() OVER (PARTITION BY CandidateId ORDER BY CreatedDate DESC) as rn
            FROM Tracket_Master_Offer
            WHERE IsDeleted = 0
        ) o ON c.CandidateId = o.CandidateId AND o.rn = 1
        WHERE c.JobId = @ActualJobId AND ISNULL(c.IsDeleted, 0) = 0;

        -- 3. Candidate Notes / Feedback
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, Color, SortDate)
        SELECT 
            'note', 'Note Added', 
            n.NoteText,
            CONVERT(NVARCHAR(30), n.CreatedDate, 126),
            n.CreatedBy, n.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            '#6B7280', n.CreatedDate
        FROM Tracket_Master_CandidateStageNotes n
        JOIN Tracket_Master_Candidate c ON n.CandidateId = c.CandidateId
        WHERE c.JobId = @ActualJobId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(n.IsDeleted, 0) = 0;

        -- 4. Interviews
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, InterviewerName, Location, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'interview', i.Title, 
            i.Description,
            CONVERT(NVARCHAR(30), i.CreatedDate, 126),
            i.CreatedBy, i.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            ISNULL(e.FirstName,'') + ' ' + ISNULL(e.LastName,''),
            i.Location,
            'Scheduled',
            CONVERT(NVARCHAR(10), i.InterviewDate, 120),
            ISNULL(CONVERT(VARCHAR(5), i.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), i.EndTime, 108), ''),
            '#3B82F6', i.CreatedDate
        FROM Tracket_Master_Interview i
        JOIN Tracket_Master_Candidate c ON i.CandidateId = c.CandidateId
        LEFT JOIN Tracket_Master_Employees e ON i.InterviewerId = e.EmployeeId
        WHERE c.JobId = @ActualJobId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(i.IsDeleted, 0) = 0;

        -- 5. Appointments
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, Location, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'appointment', a.Title, 
            a.Description,
            CONVERT(NVARCHAR(30), a.CreatedDate, 126),
            a.CreatedBy, a.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            a.Location,
            'Scheduled',
            CONVERT(NVARCHAR(10), a.AppointmentDate, 120),
            ISNULL(CONVERT(VARCHAR(5), a.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), a.EndTime, 108), ''),
            '#8B5CF6', a.CreatedDate
        FROM Tracket_Master_Appointment a
        JOIN Tracket_Master_Candidate c ON a.CandidateId = c.CandidateId
        WHERE c.JobId = @ActualJobId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(a.IsDeleted, 0) = 0;

        -- 6. Todos
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'todo', t.Title, 
            t.Description,
            CONVERT(NVARCHAR(30), t.CreatedDate, 126),
            t.CreatedBy, t.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            'Pending',
            CONVERT(NVARCHAR(10), t.TodoDate, 120),
            ISNULL(CONVERT(VARCHAR(5), t.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), t.EndTime, 108), ''),
            '#F59E0B', t.CreatedDate
        FROM Todo t
        LEFT JOIN Tracket_Master_Candidate c ON t.CandidateId = c.CandidateId AND ISNULL(c.IsDeleted, 0) = 0
        WHERE t.RelatedJobId = @ActualJobId AND ISNULL(t.IsDeleted, 0) = 0;

        -- 7. Onboarding
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'onboarding', o.Title, 
            o.Description,
            CONVERT(NVARCHAR(30), o.CreatedDate, 126),
            o.CreatedBy, o.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            'In Progress',
            CONVERT(NVARCHAR(10), o.OnboardingDate, 120),
            ISNULL(CONVERT(VARCHAR(5), o.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), o.EndTime, 108), ''),
            '#10B981', o.CreatedDate
        FROM Tracket_Master_Onboarding o
        JOIN Tracket_Master_Candidate c ON o.CandidateId = c.CandidateId
        WHERE c.JobId = @ActualJobId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(o.IsDeleted, 0) = 0;

        -- 8. Deadlines
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'deadline', d.Title, 
            d.Description,
            CONVERT(NVARCHAR(30), d.CreatedDate, 126),
            d.CreatedBy, d.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            'Active',
            CONVERT(NVARCHAR(10), d.DeadlineDate, 120),
            ISNULL(CONVERT(VARCHAR(5), d.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), d.EndTime, 108), ''),
            '#EF4444', d.CreatedDate
        FROM Tracket_Master_Deadline d
        JOIN Tracket_Master_Candidate c ON d.CandidateId = c.CandidateId
        WHERE c.JobId = @ActualJobId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(d.IsDeleted, 0) = 0;

        -- 9. Meetings
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, Location, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'meeting', m.Title, 
            m.Description,
            CONVERT(NVARCHAR(30), m.CreatedDate, 126),
            m.CreatedBy, m.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            m.MeetingLink,
            'Scheduled',
            CONVERT(NVARCHAR(10), m.MeetingDate, 120),
            ISNULL(CONVERT(VARCHAR(5), m.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), m.EndTime, 108), ''),
            '#EC4899', m.CreatedDate
        FROM Tracket_Master_Meeting m
        JOIN Tracket_Master_Candidate c ON m.CandidateId = c.CandidateId
        WHERE c.JobId = @ActualJobId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(m.IsDeleted, 0) = 0;

        DECLARE @TotalRecords INT = (SELECT COUNT(*) FROM @Timeline);

        -- Table 0: Status Info
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage, @TotalRecords AS TotalRecords;

        -- Table 1: Timeline Feed Data
        SELECT 
            Type, Title, Content, CreatedDate, UserName,
            CandidateId, CandidateName, InterviewerName, Location,
            EventStatus, EventDate, EventTime, Color, ExtraDetails
        FROM @Timeline 
        ORDER BY SortDate DESC
        OFFSET (@PageNumber - 1) * @PageSize ROWS
        FETCH NEXT @PageSize ROWS ONLY;
            
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 2. USP_GetCandidateActivityTimeline
CREATE OR ALTER PROCEDURE [dbo].[USP_GetCandidateActivityTimeline]  
    @CandidateId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        -- Create a temporary table to collect all data
        DECLARE @Timeline TABLE (
            Type NVARCHAR(50),
            Title NVARCHAR(200),
            Content NVARCHAR(MAX),
            CreatedDate NVARCHAR(50),
            UserName NVARCHAR(200),
            CandidateId BIGINT,
            CandidateName NVARCHAR(200),
            InterviewerName NVARCHAR(200),
            Location NVARCHAR(MAX),
            EventStatus NVARCHAR(50),
            EventDate NVARCHAR(50),
            EventTime NVARCHAR(50),
            Color NVARCHAR(20),
            ExtraDetails NVARCHAR(MAX),
            SortDate DATETIME
        );

        -- 1. Candidate Applied
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, Color, SortDate)
        SELECT 
            'candidate_applied', 'Candidate Applied', 
            'Applied to position',
            CONVERT(NVARCHAR(30), c.CreatedDate, 126),
            'System', c.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            '#10B981', c.CreatedDate
        FROM Tracket_Master_Candidate c
        WHERE c.CandidateId = @CandidateId AND ISNULL(c.IsDeleted, 0) = 0;

        -- 2. Candidate Stage Changes & Offers (Hiring History)
        -- Dynamically map 'Offer' stage movements as timeline offer events
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, EventStatus, Color, ExtraDetails, SortDate)
        SELECT 
            CASE WHEN s.StageName = 'Offer' THEN 'offer' ELSE 'stage_change' END,
            CASE WHEN s.StageName = 'Offer' THEN 'Offer Stage' ELSE 'Moved to ' + s.StageName END, 
            CASE WHEN s.StageName = 'Offer' THEN 'Offer Details - Salary: ' + ISNULL(o.SalaryPackage, 'N/A') + ', Joining Date: ' + ISNULL(CONVERT(NVARCHAR(10), o.JoiningDate, 120), 'N/A') + ', Client: ' + ISNULL(o.ClientName, 'N/A') + ' | Notes: ' + ISNULL(h.Notes, '') ELSE h.Notes END,
            CONVERT(NVARCHAR(30), h.CreatedDate, 126),
            h.ProcessedBy, h.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            CASE WHEN s.StageName = 'Offer' THEN ISNULL(o.Status, 'Sent') ELSE 'Completed' END,
            CASE WHEN s.StageName = 'Offer' THEN '#10B981' ELSE '#8B5CF6' END, 
            CASE WHEN s.StageName = 'Offer' THEN '{"salaryPackage":"' + ISNULL(o.SalaryPackage,'') + '","joiningDate":"' + ISNULL(CONVERT(NVARCHAR(10), o.JoiningDate, 120),'') + '","expirationDate":"' + ISNULL(CONVERT(NVARCHAR(10), o.ExpirationDate, 120),'') + '","clientName":"' + ISNULL(o.ClientName,'') + '","status":"' + ISNULL(o.Status,'') + '"}' ELSE NULL END,
            h.CreatedDate
        FROM Tracket_Candidate_Pipeline_History h
        JOIN Tracket_Master_stage s ON h.StageId = s.StageId
        JOIN Tracket_Master_Candidate c ON h.CandidateId = c.CandidateId
        LEFT JOIN (
            SELECT *, ROW_NUMBER() OVER (PARTITION BY CandidateId ORDER BY CreatedDate DESC) as rn
            FROM Tracket_Master_Offer
            WHERE IsDeleted = 0
        ) o ON c.CandidateId = o.CandidateId AND o.rn = 1
        WHERE c.CandidateId = @CandidateId AND ISNULL(c.IsDeleted, 0) = 0;

        -- 3. Candidate Notes
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, Color, SortDate)
        SELECT 
            'note', 'Note Added', 
            n.NoteText,
            CONVERT(NVARCHAR(30), n.CreatedDate, 126),
            n.CreatedBy, n.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            '#6B7280', n.CreatedDate
        FROM Tracket_Master_CandidateStageNotes n
        JOIN Tracket_Master_Candidate c ON n.CandidateId = c.CandidateId
        WHERE c.CandidateId = @CandidateId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(n.IsDeleted, 0) = 0;

        -- 4. Interviews
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, InterviewerName, Location, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'interview', i.Title, 
            i.Description,
            CONVERT(NVARCHAR(30), i.CreatedDate, 126),
            i.CreatedBy, i.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            ISNULL(e.FirstName,'') + ' ' + ISNULL(e.LastName,''),
            i.Location,
            'Scheduled',
            CONVERT(NVARCHAR(10), i.InterviewDate, 120),
            ISNULL(CONVERT(VARCHAR(5), i.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), i.EndTime, 108), ''),
            '#3B82F6', i.CreatedDate
        FROM Tracket_Master_Interview i
        JOIN Tracket_Master_Candidate c ON i.CandidateId = c.CandidateId
        LEFT JOIN Tracket_Master_Employees e ON i.InterviewerId = e.EmployeeId
        WHERE i.CandidateId = @CandidateId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(i.IsDeleted, 0) = 0;

        -- 5. Appointments
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, Location, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'appointment', a.Title, 
            a.Description,
            CONVERT(NVARCHAR(30), a.CreatedDate, 126),
            a.CreatedBy, a.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            a.Location,
            'Scheduled',
            CONVERT(NVARCHAR(10), a.AppointmentDate, 120),
            ISNULL(CONVERT(VARCHAR(5), a.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), a.EndTime, 108), ''),
            '#8B5CF6', a.CreatedDate
        FROM Tracket_Master_Appointment a
        JOIN Tracket_Master_Candidate c ON a.CandidateId = c.CandidateId
        WHERE a.CandidateId = @CandidateId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(a.IsDeleted, 0) = 0;

        -- 6. Todos
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'todo', t.Title, 
            t.Description,
            CONVERT(NVARCHAR(30), t.CreatedDate, 126),
            t.CreatedBy, t.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            'Pending',
            CONVERT(NVARCHAR(10), t.TodoDate, 120),
            ISNULL(CONVERT(VARCHAR(5), t.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), t.EndTime, 108), ''),
            '#F59E0B', t.CreatedDate
        FROM Todo t
        LEFT JOIN Tracket_Master_Candidate c ON t.CandidateId = c.CandidateId AND ISNULL(c.IsDeleted, 0) = 0
        WHERE t.CandidateId = @CandidateId AND ISNULL(t.IsDeleted, 0) = 0;

        -- 7. Onboarding
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'onboarding', o.Title, 
            o.Description,
            CONVERT(NVARCHAR(30), o.CreatedDate, 126),
            o.CreatedBy, o.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            'In Progress',
            CONVERT(NVARCHAR(10), o.OnboardingDate, 120),
            ISNULL(CONVERT(VARCHAR(5), o.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), o.EndTime, 108), ''),
            '#10B981', o.CreatedDate
        FROM Tracket_Master_Onboarding o
        JOIN Tracket_Master_Candidate c ON o.CandidateId = c.CandidateId
        WHERE o.CandidateId = @CandidateId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(o.IsDeleted, 0) = 0;

        -- 8. Deadlines
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'deadline', d.Title, 
            d.Description,
            CONVERT(NVARCHAR(30), d.CreatedDate, 126),
            d.CreatedBy, d.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            'Active',
            CONVERT(NVARCHAR(10), d.DeadlineDate, 120),
            ISNULL(CONVERT(VARCHAR(5), d.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), d.EndTime, 108), ''),
            '#EF4444', d.CreatedDate
        FROM Tracket_Master_Deadline d
        JOIN Tracket_Master_Candidate c ON d.CandidateId = c.CandidateId
        WHERE d.CandidateId = @CandidateId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(d.IsDeleted, 0) = 0;

        -- 9. Meetings
        INSERT INTO @Timeline (Type, Title, Content, CreatedDate, UserName, CandidateId, CandidateName, Location, EventStatus, EventDate, EventTime, Color, SortDate)
        SELECT 
            'meeting', m.Title, 
            m.Description,
            CONVERT(NVARCHAR(30), m.CreatedDate, 126),
            m.CreatedBy, m.CandidateId,
            ISNULL(c.FirstName,'') + ' ' + ISNULL(c.LastName,''),
            m.MeetingLink,
            'Scheduled',
            CONVERT(NVARCHAR(10), m.MeetingDate, 120),
            ISNULL(CONVERT(VARCHAR(5), m.StartTime, 108), '') + ' - ' + ISNULL(CONVERT(VARCHAR(5), m.EndTime, 108), ''),
            '#EC4899', m.CreatedDate
        FROM Tracket_Master_Meeting m
        JOIN Tracket_Master_Candidate c ON m.CandidateId = c.CandidateId
        WHERE m.CandidateId = @CandidateId AND ISNULL(c.IsDeleted, 0) = 0 AND ISNULL(m.IsDeleted, 0) = 0;

        -- Table 0: Status Info
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        -- Table 1: Timeline Feed Data
        SELECT 
            Type, Title, Content, CreatedDate, UserName,
            CandidateId, CandidateName, InterviewerName, Location,
            EventStatus, EventDate, EventTime, Color, ExtraDetails
        FROM @Timeline 
        ORDER BY SortDate DESC;
            
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
