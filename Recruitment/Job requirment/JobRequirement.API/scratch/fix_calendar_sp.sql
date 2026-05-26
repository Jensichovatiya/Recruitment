CREATE OR ALTER PROCEDURE [dbo].[usp_GetCalendarEvents]
    @StartDate DATETIME = NULL,
    @EndDate DATETIME = NULL,
    @Categories NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- Status Table
    SELECT 200 AS ResultStatus, 'Events fetched successfully' AS ResultMessage;

    DECLARE @CatTable TABLE (Category NVARCHAR(50));
    IF @Categories IS NULL OR @Categories = ''
        INSERT INTO @CatTable VALUES ('interview'),('appointment'),('todo'),('onboarding'),('deadline'),('meeting');
    ELSE
    BEGIN
        INSERT INTO @CatTable SELECT value FROM STRING_SPLIT(@Categories, ',');
    END

    SELECT * FROM (
        -- Interviews
        SELECT 
            'interview_' + CAST(InterviewId AS NVARCHAR(50)) as Id,
            'interview' as Category,
            'Interview: ' + Title as EventTitle,
            CAST(InterviewDate AS DATETIME) + CAST(ISNULL(TRY_CAST(StartTime AS TIME), '00:00:00') AS DATETIME) as StartTime,
            CAST(InterviewDate AS DATETIME) + CAST(ISNULL(TRY_CAST(EndTime AS TIME), '00:00:00') AS DATETIME) as EndTime,
            Description,
            '#3b82f6' as Color,
            CAST(0 AS BIT) as AllDay
        FROM Tracket_Master_Interview
        WHERE ISNULL(IsDeleted, 0) = 0 AND 'interview' IN (SELECT Category FROM @CatTable)

        UNION ALL

        -- Meetings
        SELECT 
            'meeting_' + CAST(MeetingId AS NVARCHAR(50)) as Id,
            'meeting' as Category,
            Title as EventTitle,
            CAST(MeetingDate AS DATETIME) + CAST(ISNULL(TRY_CAST(StartTime AS TIME), '00:00:00') AS DATETIME) as StartTime,
            CAST(MeetingDate AS DATETIME) + CAST(ISNULL(TRY_CAST(EndTime AS TIME), '00:00:00') AS DATETIME) as EndTime,
            Description,
            '#ec4899' as Color,
            CAST(ISNULL(IsAllDay, 0) AS BIT) as AllDay
        FROM Tracket_Master_Meeting
        WHERE ISNULL(IsDeleted, 0) = 0 AND 'meeting' IN (SELECT Category FROM @CatTable)

        UNION ALL

        -- Appointments
        SELECT 
            'appointment_' + CAST(AppointmentId AS NVARCHAR(50)) as Id,
            'appointment' as Category,
            Title as EventTitle,
            CAST(AppointmentDate AS DATETIME) + CAST(ISNULL(TRY_CAST(StartTime AS TIME), '00:00:00') AS DATETIME) as StartTime,
            CAST(AppointmentDate AS DATETIME) + CAST(ISNULL(TRY_CAST(EndTime AS TIME), '00:00:00') AS DATETIME) as EndTime,
            Description,
            '#8b5cf6' as Color,
            CAST(ISNULL(IsAllDay, 0) AS BIT) as AllDay
        FROM Tracket_Master_Appointment
        WHERE ISNULL(IsDeleted, 0) = 0 AND 'appointment' IN (SELECT Category FROM @CatTable)

        UNION ALL

        -- Todos
        SELECT 
            'todo_' + CAST(TodoId AS NVARCHAR(50)) as Id,
            'todo' as Category,
            Title as EventTitle,
            CAST(TodoDate AS DATETIME) + CAST(ISNULL(TRY_CAST(StartTime AS TIME), '00:00:00') AS DATETIME) as StartTime,
            CAST(TodoDate AS DATETIME) + CAST(ISNULL(TRY_CAST(EndTime AS TIME), '00:00:00') AS DATETIME) as EndTime,
            Description,
            '#f59e0b' as Color,
            CAST(ISNULL(IsAllDay, 0) AS BIT) as AllDay
        FROM Tracket_Master_Todo
        WHERE ISNULL(IsDeleted, 0) = 0 AND 'todo' IN (SELECT Category FROM @CatTable)

        UNION ALL

        -- Deadlines
        SELECT 
            'deadline_' + CAST(DeadlineId AS NVARCHAR(50)) as Id,
            'deadline' as Category,
            Title as EventTitle,
            CAST(DeadlineDate AS DATETIME) + CAST(ISNULL(TRY_CAST(StartTime AS TIME), '00:00:00') AS DATETIME) as StartTime,
            CAST(DeadlineDate AS DATETIME) + CAST(ISNULL(TRY_CAST(EndTime AS TIME), '00:00:00') AS DATETIME) as EndTime,
            Description,
            '#ef4444' as Color,
            CAST(ISNULL(IsAllDay, 0) AS BIT) as AllDay
        FROM Tracket_Master_Deadline
        WHERE ISNULL(IsDeleted, 0) = 0 AND 'deadline' IN (SELECT Category FROM @CatTable)

        UNION ALL

        -- Onboarding
        SELECT 
            'onboarding_' + CAST(OnboardingId AS NVARCHAR(50)) as Id,
            'onboarding' as Category,
            Title as EventTitle,
            CAST(OnboardingDate AS DATETIME) + CAST(ISNULL(TRY_CAST(StartTime AS TIME), '00:00:00') AS DATETIME) as StartTime,
            CAST(OnboardingDate AS DATETIME) + CAST(ISNULL(TRY_CAST(EndTime AS TIME), '00:00:00') AS DATETIME) as EndTime,
            Description,
            '#10b981' as Color,
            CAST(ISNULL(IsAllDay, 0) AS BIT) as AllDay
        FROM Tracket_Master_Onboarding
        WHERE ISNULL(IsDeleted, 0) = 0 AND 'onboarding' IN (SELECT Category FROM @CatTable)
    ) AS Events
    WHERE (@StartDate IS NULL OR StartTime >= @StartDate)
      AND (@EndDate IS NULL OR StartTime <= @EndDate)
    ORDER BY StartTime ASC;
END
