USE [Job Recruitment]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE OR ALTER PROCEDURE [dbo].[usp_GetCalendarEvents]
    @StartDate DATETIME,
    @EndDate DATETIME,
    @Categories NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- Create a temporary table to store filtered results
    DECLARE @Results TABLE (
        Id BIGINT,
        Title NVARCHAR(MAX),
        StartDateTime DATETIME,
        EndDateTime DATETIME,
        CategoryType NVARCHAR(100),
        ColorCode NVARCHAR(100),
        Description NVARCHAR(MAX),
        MeetingLink NVARCHAR(MAX),
        Location NVARCHAR(MAX),
        AllDay BIT
    );

    -- 1. Appointments (TIME data type)
    INSERT INTO @Results
    SELECT 
        CAST(a.AppointmentId AS BIGINT) AS Id,
        'Appointment: ' + a.Title AS Title,
        CAST(a.AppointmentDate AS DATETIME) + CAST(ISNULL(a.StartTime, CAST('00:00' AS TIME)) AS DATETIME) AS StartDateTime,
        CAST(a.AppointmentDate AS DATETIME) + CAST(ISNULL(a.EndTime, DATEADD(HOUR, 1, CAST('00:00' AS TIME))) AS DATETIME) AS EndDateTime,
        'appointment' AS CategoryType,
        '#8B5CF6' AS ColorCode,
        a.Description,
        NULL AS MeetingLink,
        a.Location,
        ISNULL(a.IsAllDay, 0)
    FROM Tracket_Master_Appointment a
    WHERE ISNULL(a.IsDeleted, 0) = 0
    AND a.AppointmentDate IS NOT NULL
    AND a.AppointmentDate >= @StartDate
    AND a.AppointmentDate <= @EndDate;

    -- 2. Interviews (NVARCHAR time data type - requires safe parsing)
    INSERT INTO @Results
    SELECT 
        CAST(i.InterviewId AS BIGINT) AS Id,
        'Interview: ' + ISNULL(c.FirstName + ' ' + c.LastName, i.Title) AS Title,
        CAST(i.InterviewDate AS DATETIME) + CAST(ISNULL(TRY_CAST(i.StartTime AS TIME), CAST('00:00' AS TIME)) AS DATETIME) AS StartDateTime,
        CAST(i.InterviewDate AS DATETIME) + CAST(ISNULL(TRY_CAST(i.EndTime AS TIME), DATEADD(HOUR, 1, CAST('00:00' AS TIME))) AS DATETIME) AS EndDateTime,
        'interview' AS CategoryType,
        '#3B82F6' AS ColorCode,
        i.Description,
        NULL AS MeetingLink,
        ISNULL(i.Location, 'Virtual Call') AS Location,
        ISNULL(i.IsAllDay, 0)
    FROM Tracket_Master_Interview i
    LEFT JOIN Tracket_Master_Candidate c ON i.CandidateId = c.CandidateId AND ISNULL(c.IsDeleted, 0) = 0
    WHERE ISNULL(i.IsDeleted, 0) = 0
    AND i.InterviewDate IS NOT NULL
    AND i.InterviewDate >= @StartDate
    AND i.InterviewDate <= @EndDate;

    -- 3. Todos (TIME data type)
    INSERT INTO @Results
    SELECT 
        CAST(t.TodoId AS BIGINT) AS Id,
        'Todo: ' + t.Title AS Title,
        CAST(t.TodoDate AS DATETIME) + CAST(ISNULL(t.StartTime, CAST('00:00' AS TIME)) AS DATETIME) AS StartDateTime,
        CAST(t.TodoDate AS DATETIME) + CAST(ISNULL(t.EndTime, DATEADD(HOUR, 1, CAST('00:00' AS TIME))) AS DATETIME) AS EndDateTime,
        'todo' AS CategoryType,
        '#F59E0B' AS ColorCode,
        t.Description,
        NULL AS MeetingLink,
        NULL AS Location,
        ISNULL(t.IsAllDay, 0)
    FROM Tracket_Master_Todo t
    WHERE ISNULL(t.IsDeleted, 0) = 0
    AND t.TodoDate IS NOT NULL
    AND t.TodoDate >= @StartDate
    AND t.TodoDate <= @EndDate;

    -- 4. Meetings
    INSERT INTO @Results
    SELECT 
        CAST(m.MeetingId AS BIGINT) AS Id,
        'Meeting: ' + m.Title AS Title,
        CAST(m.MeetingDate AS DATETIME) + CAST(ISNULL(m.StartTime, CAST('00:00' AS TIME)) AS DATETIME) AS StartDateTime,
        CAST(m.MeetingDate AS DATETIME) + CAST(ISNULL(m.EndTime, DATEADD(HOUR, 1, CAST('00:00' AS TIME))) AS DATETIME) AS EndDateTime,
        'meeting' AS CategoryType,
        '#EC4899' AS ColorCode,
        m.Description,
        ISNULL(m.MeetingLink, '') AS MeetingLink,
        NULL AS Location,
        ISNULL(m.IsAllDay, 0)
    FROM Tracket_Master_Meeting m
    WHERE ISNULL(m.IsDeleted, 0) = 0
    AND m.MeetingDate IS NOT NULL
    AND m.MeetingDate >= @StartDate
    AND m.MeetingDate <= @EndDate;

    -- 5. Deadlines
    INSERT INTO @Results
    SELECT 
        CAST(d.DeadlineId AS BIGINT) AS Id,
        'Deadline: ' + d.Title AS Title,
        CAST(d.DeadlineDate AS DATETIME) + CAST(ISNULL(d.StartTime, CAST('00:00' AS TIME)) AS DATETIME) AS StartDateTime,
        CAST(d.DeadlineDate AS DATETIME) + CAST(ISNULL(d.EndTime, DATEADD(HOUR, 1, CAST('00:00' AS TIME))) AS DATETIME) AS EndDateTime,
        'deadline' AS CategoryType,
        '#EF4444' AS ColorCode,
        d.Description,
        NULL AS MeetingLink,
        NULL AS Location,
        ISNULL(d.IsAllDay, 0)
    FROM Tracket_Master_Deadline d
    WHERE ISNULL(d.IsDeleted, 0) = 0
    AND d.DeadlineDate IS NOT NULL
    AND d.DeadlineDate >= @StartDate
    AND d.DeadlineDate <= @EndDate;

    -- Return Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Return Data
    SELECT 
        Id,
        Title AS EventTitle,
        StartDateTime AS StartTime,
        EndDateTime AS EndTime,
        CategoryType AS Category,
        ColorCode AS Color,
        Description,
        AllDay,
        MeetingLink,
        Location
    FROM @Results
    WHERE (@Categories IS NULL OR CategoryType IN (SELECT value FROM STRING_SPLIT(@Categories, ',')))
    ORDER BY StartDateTime ASC;
END
GO
