USE [Job Recruitment]
GO

-- ============================================================
-- CALENDAR EVENT DETAIL ENRICHMENT MIGRATION
-- Adds JobName and InterviewerName to all 6 GetById procedures
-- Job table: Tracket_Master_job (JobId, JobTitle)
-- Employee table: Tracket_Master_Employees (EmployeeId, FirstName, LastName)
-- ============================================================

-- ============================================================
-- 1. USP_GetInterviewById — add JobName + InterviewerName
-- ============================================================
CREATE OR ALTER PROCEDURE [dbo].[USP_GetInterviewById]
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @InterviewId BIGINT = NULL;
        DECLARE @GuidVal UNIQUEIDENTIFIER = TRY_CAST(@Id AS UNIQUEIDENTIFIER);

        -- Resolve: accept GUID string OR numeric InterviewId
        IF @GuidVal IS NOT NULL
            SELECT @InterviewId = InterviewId FROM Tracket_Master_Interview WHERE Guid = @GuidVal AND ISNULL(IsDeleted,0)=0;
        ELSE
            SET @InterviewId = TRY_CAST(@Id AS BIGINT);

        IF @InterviewId IS NOT NULL AND EXISTS (SELECT 1 FROM Tracket_Master_Interview WHERE InterviewId = @InterviewId AND ISNULL(IsDeleted,0)=0)
        BEGIN
            SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
            SELECT
                i.InterviewId,
                CAST(i.Guid AS NVARCHAR(36)) AS guid,
                i.Title,
                i.InterviewDate,
                i.EndDate,
                i.StartTime,
                i.EndTime,
                i.IsAllDay,
                i.IsMultiDay,
                i.RepeatPattern,
                i.CandidateId,
                i.JobId,
                i.InterviewerId,
                i.Location,
                i.Description,
                i.IsDeleted,
                i.CreatedBy,
                i.CreatedDate,
                i.UpdatedBy,
                i.UpdatedDate,
                i.SourceFrom,
                -- Enriched fields
                j.JobTitle AS JobName,
                ISNULL(emp.FirstName,'') + ' ' + ISNULL(emp.LastName,'') AS InterviewerName,
                loc.Name AS LocationName
            FROM Tracket_Master_Interview i
            LEFT JOIN Tracket_Master_job j
                ON j.JobId = i.JobId AND ISNULL(j.IsDeleted,0)=0
            LEFT JOIN Tracket_Master_Employees emp
                ON emp.EmployeeId = i.InterviewerId AND ISNULL(emp.IsDeleted,0)=0
            LEFT JOIN Tracket_Master_GeneralMaster loc
                ON loc.Category = 'InterviewLocation' AND loc.Id = TRY_CAST(i.Location AS INT)
            WHERE i.InterviewId = @InterviewId;
        END
        ELSE
        BEGIN
            SELECT 404 AS ResultStatus, 'Interview not found' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- ============================================================
-- 2. USP_GetAppointmentById — add JobName
-- ============================================================
CREATE OR ALTER PROCEDURE [dbo].[USP_GetAppointmentById]
    @Id NVARCHAR(36)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @AppointmentId INT = NULL;
    DECLARE @Guid UNIQUEIDENTIFIER = TRY_CAST(@Id AS UNIQUEIDENTIFIER);

    SELECT TOP 1 @AppointmentId = AppointmentId
    FROM Tracket_Master_Appointment
    WHERE (@Guid IS NOT NULL AND Guid = @Guid)
       OR (ISNUMERIC(@Id) = 1 AND AppointmentId = TRY_CAST(@Id AS INT));

    BEGIN TRY
        IF @AppointmentId IS NOT NULL
        BEGIN
            SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
            SELECT
                a.*,
                CAST(a.Guid AS NVARCHAR(36)) AS id,
                loc.Name AS LocationName,
                j.JobTitle AS JobName
            FROM Tracket_Master_Appointment a
            LEFT JOIN Tracket_Master_GeneralMaster loc
                ON loc.Category = 'InterviewLocation' AND loc.Id = TRY_CAST(a.Location AS INT)
            LEFT JOIN Tracket_Master_job j
                ON j.JobId = a.JobId AND ISNULL(j.IsDeleted,0)=0
            WHERE a.AppointmentId = @AppointmentId;
        END
        ELSE
        BEGIN
            SELECT 404 AS ResultStatus, 'No record found' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- ============================================================
-- 3. USP_GetTodoById — add JobName
-- ============================================================
CREATE OR ALTER PROCEDURE [dbo].[USP_GetTodoById]
    @Id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF EXISTS (SELECT 1 FROM Todo WHERE TodoId = @Id AND ISNULL(IsDeleted, 0) = 0)
        BEGIN
            SELECT 200 AS ResultStatus, 'Todo fetched successfully' AS ResultMessage;
            SELECT
                t.TodoId,
                t.Title,
                t.TodoDate,
                t.EndDate,
                t.StartTime,
                t.EndTime,
                t.IsAllDay,
                t.IsMultiDay,
                t.RepeatPattern,
                t.[Priority],
                t.CandidateId,
                t.RelatedJobId,
                t.[Description],
                t.IsDeleted,
                t.CreatedBy,
                t.CreatedDate,
                t.UpdatedBy,
                t.UpdatedDate,
                t.CreatedFrom,
                t.UpdatedFrom,
                -- Enriched: use RelatedJobId as the link
                j.JobTitle AS JobName
            FROM Todo t
            LEFT JOIN Tracket_Master_job j
                ON j.JobId = t.RelatedJobId AND ISNULL(j.IsDeleted,0)=0
            WHERE t.TodoId = @Id AND ISNULL(t.IsDeleted, 0) = 0;
        END
        ELSE
        BEGIN
            SELECT 404 AS ResultStatus, 'Todo record not found' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- ============================================================
-- 4. USP_GetMeetingById — add JobName
-- ============================================================
CREATE OR ALTER PROCEDURE [dbo].[USP_GetMeetingById]
    @Id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF EXISTS (SELECT 1 FROM Tracket_Master_Meeting WHERE MeetingId = @Id AND ISNULL(IsDeleted, 0) = 0)
        BEGIN
            SELECT 200 AS ResultStatus, 'Meeting fetched successfully' AS ResultMessage;
            SELECT
                m.MeetingId,
                m.Title,
                m.MeetingDate,
                m.EndDate,
                m.StartTime,
                m.EndTime,
                m.IsAllDay,
                m.IsMultiDay,
                m.RepeatPattern,
                m.Attendees,
                m.MeetingLink,
                m.CandidateId,
                m.JobId,
                m.[Description],
                m.CreatedBy,
                m.CreatedDate,
                m.UpdatedBy,
                m.UpdatedDate,
                m.CreatedFrom,
                m.UpdatedFrom,
                -- Enriched
                j.JobTitle AS JobName
            FROM Tracket_Master_Meeting m
            LEFT JOIN Tracket_Master_job j
                ON j.JobId = m.JobId AND ISNULL(j.IsDeleted,0)=0
            WHERE m.MeetingId = @Id AND ISNULL(m.IsDeleted, 0) = 0;
        END
        ELSE
        BEGIN
            SELECT 404 AS ResultStatus, 'Meeting not found' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- ============================================================
-- 5. USP_GetDeadlineById — add JobName
-- ============================================================
CREATE OR ALTER PROCEDURE [dbo].[USP_GetDeadlineById]
    @DeadlineId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF EXISTS (SELECT 1 FROM Tracket_Master_Deadline WHERE DeadlineId = @DeadlineId AND ISNULL(IsDeleted, 0) = 0)
        BEGIN
            SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
            SELECT
                d.DeadlineId,
                CAST(d.Guid AS NVARCHAR(36)) AS id,
                d.Title,
                d.DeadlineDate,
                d.EndDate,
                d.StartTime,
                d.EndTime,
                d.IsAllDay,
                d.IsMultiDay,
                d.RepeatPattern,
                d.RepeatTypeId,
                d.RelatedTo,
                d.RelatedToId,
                d.CandidateId,
                d.JobId,
                d.EmployeeId,
                d.[Description],
                d.IsDeleted,
                d.CreatedBy,
                d.CreatedDate,
                d.UpdatedBy,
                d.UpdatedDate,
                d.CreatedFrom,
                d.UpdatedFrom,
                d.SourceFrom,
                -- Enriched
                j.JobTitle AS JobName
            FROM Tracket_Master_Deadline d
            LEFT JOIN Tracket_Master_job j
                ON j.JobId = d.JobId AND ISNULL(j.IsDeleted,0)=0
            WHERE d.DeadlineId = @DeadlineId AND ISNULL(d.IsDeleted, 0) = 0;
        END
        ELSE
        BEGIN
            SELECT 404 AS ResultStatus, 'Deadline not found' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- ============================================================
-- 6. Usp_GetOnboardingById — add JobName
-- ============================================================
CREATE OR ALTER PROCEDURE [dbo].[Usp_GetOnboardingById]
    @Id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF EXISTS (SELECT 1 FROM Tracket_Master_Onboarding WHERE OnboardingId = @Id AND ISNULL(IsDeleted, 0) = 0)
        BEGIN
            SELECT 200 AS ResultStatus, 'Onboarding fetched successfully' AS ResultMessage;
            SELECT
                o.OnboardingId,
                o.Title,
                o.OnboardingDate,
                o.EndDate,
                o.StartTime,
                o.EndTime,
                o.IsAllDay,
                o.IsMultiDay,
                o.RepeatPattern,
                o.CandidateId,
                o.JobId,
                o.DepartmentName,
                o.[Description],
                o.CreatedBy,
                o.CreatedDate,
                o.UpdatedBy,
                o.UpdatedDate,
                o.CreatedFrom,
                o.UpdatedFrom,
                o.IsDeleted,
                -- Enriched
                j.JobTitle AS JobName
            FROM Tracket_Master_Onboarding o
            LEFT JOIN Tracket_Master_job j
                ON j.JobId = o.JobId AND ISNULL(j.IsDeleted,0)=0
            WHERE o.OnboardingId = @Id AND ISNULL(o.IsDeleted, 0) = 0;
        END
        ELSE
        BEGIN
            SELECT 404 AS ResultStatus, 'Onboarding record not found' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

PRINT 'Event Detail Enrichment: all 6 GetById SPs updated with JobName + InterviewerName joins.';
