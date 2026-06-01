USE [Job Recruitment]
GO

-- ============================================================
-- CALENDAR MULTI-DAY ENDDATE MIGRATION
-- Adds EndDate support to all 5 non-interview calendar tables
-- Run once against [Job Recruitment] database
-- ============================================================

-- ============================================================
-- STEP 1: ADD EndDate COLUMNS
-- ============================================================

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Tracket_Master_Appointment' AND COLUMN_NAME='EndDate')
    ALTER TABLE [dbo].[Tracket_Master_Appointment] ADD EndDate DATETIME NULL;
GO

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Todo' AND COLUMN_NAME='EndDate')
    ALTER TABLE [dbo].[Todo] ADD EndDate DATETIME NULL;
GO

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Tracket_Master_Onboarding' AND COLUMN_NAME='EndDate')
    ALTER TABLE [dbo].[Tracket_Master_Onboarding] ADD EndDate DATETIME NULL;
GO

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Tracket_Master_Deadline' AND COLUMN_NAME='EndDate')
    ALTER TABLE [dbo].[Tracket_Master_Deadline] ADD EndDate DATETIME NULL;
GO

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Tracket_Master_Meeting' AND COLUMN_NAME='EndDate')
    ALTER TABLE [dbo].[Tracket_Master_Meeting] ADD EndDate DATETIME NULL;
GO

-- ============================================================
-- STEP 2: UPDATE usp_GetCalendarEvents
-- Use EndDate for EndDateTime and overlap-aware range checks
-- ============================================================

CREATE OR ALTER PROCEDURE [dbo].[usp_GetCalendarEvents]
    @StartDate DATETIME,
    @EndDate DATETIME,
    @Categories NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Results TABLE (
        Id NVARCHAR(100),
        Title NVARCHAR(MAX),
        StartDateTime DATETIME,
        EndDateTime DATETIME,
        CategoryType NVARCHAR(100),
        ColorCode NVARCHAR(100),
        Description NVARCHAR(MAX),
        MeetingLink NVARCHAR(MAX),
        Location NVARCHAR(MAX),
        AllDay BIT,
        CandidateId BIGINT,
        JobId BIGINT
    );

    -- 1. Appointments
    INSERT INTO @Results
    SELECT
        CAST(a.AppointmentId AS NVARCHAR(100)) AS Id,
        'Appointment: ' + a.Title AS Title,
        CAST(a.AppointmentDate AS DATETIME) + CAST(ISNULL(a.StartTime, CAST('00:00' AS TIME)) AS DATETIME) AS StartDateTime,
        CASE
            WHEN a.EndDate IS NOT NULL THEN a.EndDate
            ELSE CAST(a.AppointmentDate AS DATETIME) + CAST(ISNULL(a.EndTime, DATEADD(HOUR, 1, CAST('00:00' AS TIME))) AS DATETIME)
        END AS EndDateTime,
        'appointment' AS CategoryType,
        '#8B5CF6' AS ColorCode,
        a.Description,
        NULL AS MeetingLink,
        a.Location,
        ISNULL(a.IsAllDay, 0),
        a.CandidateId,
        a.JobId
    FROM Tracket_Master_Appointment a
    WHERE ISNULL(a.IsDeleted, 0) = 0
    AND a.AppointmentDate IS NOT NULL
    AND a.AppointmentDate <= @EndDate
    AND ISNULL(CAST(a.EndDate AS DATE), CAST(a.AppointmentDate AS DATE)) >= CAST(@StartDate AS DATE);

    -- 2. Interviews (Return Guid as Id)
    INSERT INTO @Results
    SELECT
        CAST(i.Guid AS NVARCHAR(100)) AS Id,
        ISNULL(i.Title, 'Interview') + CASE WHEN c.FirstName IS NOT NULL THEN ' - ' + c.FirstName + ' ' + ISNULL(c.LastName, '') ELSE '' END AS Title,
        CAST(i.InterviewDate AS DATETIME) + CAST(ISNULL(TRY_CAST(i.StartTime AS TIME), CAST('00:00' AS TIME)) AS DATETIME) AS StartDateTime,
        CASE
            WHEN i.EndDate IS NOT NULL THEN i.EndDate
            ELSE CAST(i.InterviewDate AS DATETIME) + CAST(ISNULL(TRY_CAST(i.EndTime AS TIME), DATEADD(HOUR, 1, CAST('00:00' AS TIME))) AS DATETIME)
        END AS EndDateTime,
        'interview' AS CategoryType,
        '#3B82F6' AS ColorCode,
        i.Description,
        NULL AS MeetingLink,
        ISNULL(i.Location, 'Virtual Call') AS Location,
        ISNULL(i.IsAllDay, 0),
        i.CandidateId,
        i.JobId
    FROM Tracket_Master_Interview i
    LEFT JOIN Tracket_Master_Candidate c ON i.CandidateId = c.CandidateId AND ISNULL(c.IsDeleted, 0) = 0
    WHERE ISNULL(i.IsDeleted, 0) = 0
    AND i.InterviewDate IS NOT NULL
    AND i.InterviewDate <= @EndDate
    AND ISNULL(i.EndDate, i.InterviewDate) >= @StartDate;

    -- 3. Todos
    INSERT INTO @Results
    SELECT
        CAST(t.TodoId AS NVARCHAR(100)) AS Id,
        'Todo: ' + t.Title AS Title,
        CAST(t.TodoDate AS DATETIME) + CAST(ISNULL(TRY_CAST(t.StartTime AS TIME), CAST('00:00' AS TIME)) AS DATETIME) AS StartDateTime,
        CASE
            WHEN t.EndDate IS NOT NULL THEN t.EndDate
            ELSE CAST(t.TodoDate AS DATETIME) + CAST(ISNULL(TRY_CAST(t.EndTime AS TIME), DATEADD(HOUR, 1, CAST('00:00' AS TIME))) AS DATETIME)
        END AS EndDateTime,
        'todo' AS CategoryType,
        '#F59E0B' AS ColorCode,
        t.Description,
        NULL AS MeetingLink,
        NULL AS Location,
        ISNULL(t.IsAllDay, 0),
        NULL AS CandidateId,
        t.RelatedJobId AS JobId
    FROM Todo t
    WHERE ISNULL(t.IsDeleted, 0) = 0
    AND t.TodoDate IS NOT NULL
    AND t.TodoDate <= @EndDate
    AND ISNULL(CAST(t.EndDate AS DATE), CAST(t.TodoDate AS DATE)) >= CAST(@StartDate AS DATE);

    -- 4. Meetings
    INSERT INTO @Results
    SELECT
        CAST(m.MeetingId AS NVARCHAR(100)) AS Id,
        'Meeting: ' + m.Title AS Title,
        CAST(m.MeetingDate AS DATETIME) + CAST(ISNULL(m.StartTime, CAST('00:00' AS TIME)) AS DATETIME) AS StartDateTime,
        CASE
            WHEN m.EndDate IS NOT NULL THEN m.EndDate
            ELSE CAST(m.MeetingDate AS DATETIME) + CAST(ISNULL(m.EndTime, DATEADD(HOUR, 1, CAST('00:00' AS TIME))) AS DATETIME)
        END AS EndDateTime,
        'meeting' AS CategoryType,
        '#EC4899' AS ColorCode,
        m.Description,
        ISNULL(m.MeetingLink, '') AS MeetingLink,
        NULL AS Location,
        ISNULL(m.IsAllDay, 0),
        NULL AS CandidateId,
        NULL AS JobId
    FROM Tracket_Master_Meeting m
    WHERE ISNULL(m.IsDeleted, 0) = 0
    AND m.MeetingDate IS NOT NULL
    AND m.MeetingDate <= @EndDate
    AND ISNULL(CAST(m.EndDate AS DATE), CAST(m.MeetingDate AS DATE)) >= CAST(@StartDate AS DATE);

    -- 5. Deadlines
    INSERT INTO @Results
    SELECT
        CAST(d.DeadlineId AS NVARCHAR(100)) AS Id,
        'Deadline: ' + d.Title AS Title,
        CAST(d.DeadlineDate AS DATETIME) + CAST(ISNULL(TRY_CAST(d.StartTime AS TIME), CAST('00:00' AS TIME)) AS DATETIME) AS StartDateTime,
        CASE
            WHEN d.EndDate IS NOT NULL THEN d.EndDate
            ELSE CAST(d.DeadlineDate AS DATETIME) + CAST(ISNULL(TRY_CAST(d.EndTime AS TIME), DATEADD(HOUR, 1, CAST('00:00' AS TIME))) AS DATETIME)
        END AS EndDateTime,
        'deadline' AS CategoryType,
        '#EF4444' AS ColorCode,
        d.Description,
        NULL AS MeetingLink,
        NULL AS Location,
        ISNULL(d.IsAllDay, 0),
        d.CandidateId,
        NULL AS JobId
    FROM Tracket_Master_Deadline d
    WHERE ISNULL(d.IsDeleted, 0) = 0
    AND d.DeadlineDate IS NOT NULL
    AND d.DeadlineDate <= @EndDate
    AND ISNULL(CAST(d.EndDate AS DATE), CAST(d.DeadlineDate AS DATE)) >= CAST(@StartDate AS DATE);

    -- 6. Onboardings
    INSERT INTO @Results
    SELECT
        CAST(o.OnboardingId AS NVARCHAR(100)) AS Id,
        'Onboarding: ' + o.Title AS Title,
        CAST(o.OnboardingDate AS DATETIME) + CAST(ISNULL(o.StartTime, CAST('00:00' AS TIME)) AS DATETIME) AS StartDateTime,
        CASE
            WHEN o.EndDate IS NOT NULL THEN o.EndDate
            ELSE CAST(o.OnboardingDate AS DATETIME) + CAST(ISNULL(o.EndTime, DATEADD(HOUR, 1, CAST('00:00' AS TIME))) AS DATETIME)
        END AS EndDateTime,
        'onboarding' AS CategoryType,
        '#10B981' AS ColorCode,
        o.Description,
        NULL AS MeetingLink,
        NULL AS Location,
        ISNULL(o.IsAllDay, 0),
        o.CandidateId,
        NULL AS JobId
    FROM Tracket_Master_Onboarding o
    WHERE ISNULL(o.IsDeleted, 0) = 0
    AND o.OnboardingDate IS NOT NULL
    AND o.OnboardingDate <= @EndDate
    AND ISNULL(CAST(o.EndDate AS DATE), CAST(o.OnboardingDate AS DATE)) >= CAST(@StartDate AS DATE);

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
        Location,
        CandidateId,
        JobId
    FROM @Results
    WHERE (@Categories IS NULL OR CategoryType IN (SELECT value FROM STRING_SPLIT(@Categories, ',')))
    ORDER BY StartDateTime ASC;
END
GO

-- ============================================================
-- STEP 3: UPDATE AddEdit stored procedures to persist EndDate
-- ============================================================

-- 3a. Usp_AddEditAppointment
CREATE OR ALTER PROCEDURE [dbo].[Usp_AddEditAppointment]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @AppointmentId INT, @GuidStr NVARCHAR(36), @Title NVARCHAR(255),
            @AppointmentDate NVARCHAR(100), @EndDate NVARCHAR(100),
            @StartTime NVARCHAR(50), @EndTime NVARCHAR(50),
            @IsAllDay BIT, @IsMultiDay BIT, @RepeatPattern NVARCHAR(100),
            @CandidateId BIGINT, @JobId BIGINT, @Location NVARCHAR(MAX),
            @Description NVARCHAR(MAX), @UserActionBy NVARCHAR(100);

    SELECT @AppointmentId = appointmentId, @GuidStr = id, @Title = title,
           @AppointmentDate = appointmentDate, @EndDate = endDate,
           @StartTime = startTime, @EndTime = endTime,
           @IsAllDay = isAllDay, @IsMultiDay = isMultiDay, @RepeatPattern = repeatPattern,
           @CandidateId = candidateId, @JobId = jobId, @Location = location,
           @Description = description, @UserActionBy = userActionBy
    FROM OPENJSON(@JsonData) WITH (
        appointmentId INT        '$.appointmentId',
        id            NVARCHAR(36) '$.id',
        title         NVARCHAR(255) '$.title',
        appointmentDate NVARCHAR(100) '$.appointmentDate',
        endDate       NVARCHAR(100) '$.endDate',
        startTime     NVARCHAR(50) '$.startTime',
        endTime       NVARCHAR(50) '$.endTime',
        isAllDay      BIT          '$.isAllDay',
        isMultiDay    BIT          '$.isMultiDay',
        repeatPattern NVARCHAR(100) '$.repeatPattern',
        candidateId   BIGINT       '$.candidateId',
        jobId         BIGINT       '$.jobId',
        location      NVARCHAR(MAX) '$.location',
        description   NVARCHAR(MAX) '$.description',
        userActionBy  NVARCHAR(100) '$.userActionBy'
    );

    SET @CandidateId = NULLIF(@CandidateId, 0);
    SET @JobId       = NULLIF(@JobId, 0);

    DECLARE @FinalDate    DATETIME = ISNULL(TRY_CAST(@AppointmentDate AS DATETIME), GETDATE());
    DECLARE @FinalEndDate DATETIME = TRY_CAST(@EndDate AS DATETIME);

    IF EXISTS (
        SELECT 1 FROM Tracket_Master_Appointment
        WHERE AppointmentId = @AppointmentId
           OR (@GuidStr IS NOT NULL AND Guid = TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER))
    )
    BEGIN
        UPDATE Tracket_Master_Appointment SET
            Title         = ISNULL(@Title, Title),
            AppointmentDate = @FinalDate,
            EndDate       = @FinalEndDate,
            StartTime     = ISNULL(@StartTime, StartTime),
            EndTime       = ISNULL(@EndTime, EndTime),
            IsAllDay      = ISNULL(@IsAllDay, IsAllDay),
            IsMultiDay    = ISNULL(@IsMultiDay, IsMultiDay),
            RepeatPattern = ISNULL(@RepeatPattern, RepeatPattern),
            CandidateId   = @CandidateId,
            JobId         = @JobId,
            Location      = ISNULL(@Location, Location),
            Description   = ISNULL(@Description, Description),
            UpdatedBy     = @UserActionBy,
            UpdatedDate   = GETDATE()
        WHERE AppointmentId = @AppointmentId
           OR (@GuidStr IS NOT NULL AND Guid = TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER));
    END
    ELSE
    BEGIN
        INSERT INTO Tracket_Master_Appointment (
            Guid, Title, AppointmentDate, EndDate, StartTime, EndTime,
            IsAllDay, IsMultiDay, RepeatPattern,
            CandidateId, JobId, Location, Description,
            CreatedBy, CreatedDate, IsDeleted
        ) VALUES (
            ISNULL(TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER), NEWID()),
            @Title, @FinalDate, @FinalEndDate, @StartTime, @EndTime,
            ISNULL(@IsAllDay, 0), ISNULL(@IsMultiDay, 0), @RepeatPattern,
            @CandidateId, @JobId, @Location, @Description,
            @UserActionBy, GETDATE(), 0
        );
    END

    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    SELECT TOP 1
        AppointmentId,
        CAST(Guid AS NVARCHAR(36)) AS guid,
        Title, AppointmentDate, EndDate, StartTime, EndTime,
        IsAllDay, IsMultiDay, RepeatPattern,
        CandidateId, JobId, Location, Description,
        IsDeleted, CreatedBy, CreatedDate, UpdatedBy, UpdatedDate
    FROM Tracket_Master_Appointment
    ORDER BY CreatedDate DESC;
END
GO

-- 3b. USP_AddEditTodo
CREATE OR ALTER PROCEDURE [dbo].[USP_AddEditTodo]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @TodoId       BIGINT,
            @Title        NVARCHAR(500),
            @TodoDate     DATETIME,
            @EndDate      DATETIME,
            @StartTime    NVARCHAR(50),
            @EndTime      NVARCHAR(50),
            @IsAllDay     BIT,
            @IsMultiDay   BIT,
            @RepeatPattern NVARCHAR(100),
            @Priority     NVARCHAR(50),
            @CandidateId  BIGINT,
            @RelatedJobId BIGINT,
            @Description  NVARCHAR(MAX),
            @UserActionBy NVARCHAR(1600),
            @SourceFrom   NVARCHAR(1600);

    SELECT
        @TodoId       = ISNULL(JSON_VALUE(@JsonData, '$.todoId'),       JSON_VALUE(@JsonData, '$.TodoId')),
        @Title        = ISNULL(JSON_VALUE(@JsonData, '$.title'),        JSON_VALUE(@JsonData, '$.Title')),
        @TodoDate     = ISNULL(JSON_VALUE(@JsonData, '$.todoDate'),     JSON_VALUE(@JsonData, '$.TodoDate')),
        @EndDate      = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.endDate'), JSON_VALUE(@JsonData, '$.EndDate')) AS DATETIME),
        @StartTime    = ISNULL(JSON_VALUE(@JsonData, '$.startTime'),    JSON_VALUE(@JsonData, '$.StartTime')),
        @EndTime      = ISNULL(JSON_VALUE(@JsonData, '$.endTime'),      JSON_VALUE(@JsonData, '$.EndTime')),
        @IsAllDay     = ISNULL(CAST(JSON_VALUE(@JsonData, '$.isAllDay')  AS BIT), 0),
        @IsMultiDay   = ISNULL(CAST(JSON_VALUE(@JsonData, '$.isMultiDay') AS BIT), 0),
        @RepeatPattern= ISNULL(JSON_VALUE(@JsonData, '$.repeatPattern'),JSON_VALUE(@JsonData, '$.RepeatPattern')),
        @Priority     = ISNULL(JSON_VALUE(@JsonData, '$.priority'),     JSON_VALUE(@JsonData, '$.Priority')),
        @CandidateId  = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.candidateId'), JSON_VALUE(@JsonData, '$.CandidateId')) AS BIGINT),
        @RelatedJobId = ISNULL(CAST(JSON_VALUE(@JsonData, '$.relatedJobId') AS BIGINT), 0),
        @Description  = ISNULL(JSON_VALUE(@JsonData, '$.description'),  JSON_VALUE(@JsonData, '$.Description')),
        @UserActionBy = ISNULL(JSON_VALUE(@JsonData, '$.userActionBy'), 'System'),
        @SourceFrom   = ISNULL(JSON_VALUE(@JsonData, '$.sourceFrom'),   'Web_Portal');

    BEGIN TRY
        BEGIN TRANSACTION;

        IF ISNULL(@TodoId, 0) = 0
        BEGIN
            INSERT INTO Todo
                (Title, TodoDate, EndDate, StartTime, EndTime, IsAllDay, IsMultiDay,
                 RepeatPattern, [Priority], CandidateId, RelatedJobId, [Description],
                 CreatedBy, CreatedFrom, CreatedDate, IsDeleted)
            VALUES
                (@Title, @TodoDate, @EndDate, @StartTime, @EndTime, @IsAllDay, @IsMultiDay,
                 @RepeatPattern, @Priority, @CandidateId, @RelatedJobId, @Description,
                 @UserActionBy, @SourceFrom, GETDATE(), 0);

            SET @TodoId = SCOPE_IDENTITY();
            COMMIT TRANSACTION;
            SELECT 201 AS ResultStatus, 'Todo created successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            IF NOT EXISTS (SELECT 1 FROM Todo WHERE TodoId = @TodoId AND IsDeleted = 0)
            BEGIN
                ROLLBACK TRANSACTION;
                SELECT 404 AS ResultStatus, 'Todo record not found' AS ResultMessage;
                RETURN;
            END

            UPDATE Todo
            SET Title         = @Title,
                TodoDate      = @TodoDate,
                EndDate       = @EndDate,
                StartTime     = @StartTime,
                EndTime       = @EndTime,
                IsAllDay      = @IsAllDay,
                IsMultiDay    = @IsMultiDay,
                RepeatPattern = @RepeatPattern,
                [Priority]    = @Priority,
                CandidateId   = @CandidateId,
                RelatedJobId  = @RelatedJobId,
                [Description] = @Description,
                UpdatedBy     = @UserActionBy,
                UpdatedFrom   = @SourceFrom,
                UpdatedDate   = GETDATE()
            WHERE TodoId = @TodoId AND IsDeleted = 0;

            COMMIT TRANSACTION;
            SELECT 200 AS ResultStatus, 'Todo updated successfully' AS ResultMessage;
        END

        SELECT TodoId, Title, TodoDate, EndDate, StartTime, EndTime,
               IsAllDay, IsMultiDay, RepeatPattern, [Priority],
               CandidateId, RelatedJobId, [Description], IsDeleted,
               CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, CreatedFrom, UpdatedFrom
        FROM Todo
        WHERE TodoId = @TodoId;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 3c. USP_AddEditOnboarding
CREATE OR ALTER PROCEDURE [dbo].[USP_AddEditOnboarding]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @OnboardingId  BIGINT,
            @Title         NVARCHAR(200),
            @OnboardingDate DATE,
            @EndDate        DATETIME,
            @StartTime     TIME,
            @EndTime       TIME,
            @IsAllDay      BIT,
            @IsMultiDay    BIT,
            @RepeatPattern NVARCHAR(50),
            @CandidateId   BIGINT,
            @JobId         BIGINT,
            @DepartmentName NVARCHAR(200),
            @Description   NVARCHAR(MAX),
            @UserActionBy  NVARCHAR(800),
            @SourceFrom    NVARCHAR(800);

    SELECT
        @OnboardingId   = ISNULL(JSON_VALUE(@JsonData, '$.onboardingId'),   JSON_VALUE(@JsonData, '$.OnboardingId')),
        @Title          = ISNULL(JSON_VALUE(@JsonData, '$.title'),          JSON_VALUE(@JsonData, '$.Title')),
        @OnboardingDate = ISNULL(JSON_VALUE(@JsonData, '$.onboardingDate'), JSON_VALUE(@JsonData, '$.OnboardingDate')),
        @EndDate        = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.endDate'), JSON_VALUE(@JsonData, '$.EndDate')) AS DATETIME),
        @StartTime      = ISNULL(JSON_VALUE(@JsonData, '$.startTime'),      JSON_VALUE(@JsonData, '$.StartTime')),
        @EndTime        = ISNULL(JSON_VALUE(@JsonData, '$.endTime'),        JSON_VALUE(@JsonData, '$.EndTime')),
        @IsAllDay       = ISNULL(CAST(JSON_VALUE(@JsonData, '$.isAllDay')  AS BIT), 0),
        @IsMultiDay     = ISNULL(CAST(JSON_VALUE(@JsonData, '$.isMultiDay') AS BIT), 0),
        @RepeatPattern  = ISNULL(JSON_VALUE(@JsonData, '$.repeatPattern'),  JSON_VALUE(@JsonData, '$.RepeatPattern')),
        @CandidateId    = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.candidateId'), JSON_VALUE(@JsonData, '$.CandidateId')) AS BIGINT),
        @JobId          = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.jobId'),        JSON_VALUE(@JsonData, '$.JobId'))        AS BIGINT),
        @DepartmentName = ISNULL(JSON_VALUE(@JsonData, '$.departmentName'), JSON_VALUE(@JsonData, '$.DepartmentName')),
        @Description    = ISNULL(JSON_VALUE(@JsonData, '$.description'),    JSON_VALUE(@JsonData, '$.Description')),
        @UserActionBy   = ISNULL(JSON_VALUE(@JsonData, '$.userActionBy'), 'System'),
        @SourceFrom     = ISNULL(JSON_VALUE(@JsonData, '$.sourceFrom'),   'Web_Portal');

    BEGIN TRY
        BEGIN TRANSACTION;

        IF ISNULL(@OnboardingId, 0) = 0
        BEGIN
            INSERT INTO Tracket_Master_Onboarding
                (Title, OnboardingDate, EndDate, StartTime, EndTime, IsAllDay, IsMultiDay,
                 RepeatPattern, CandidateId, JobId, DepartmentName, [Description],
                 CreatedBy, CreatedFrom, CreatedDate, IsDeleted)
            VALUES
                (@Title, @OnboardingDate, @EndDate, @StartTime, @EndTime, @IsAllDay, @IsMultiDay,
                 @RepeatPattern, @CandidateId, @JobId, @DepartmentName, @Description,
                 @UserActionBy, @SourceFrom, GETDATE(), 0);

            SET @OnboardingId = SCOPE_IDENTITY();
            COMMIT TRANSACTION;
            SELECT 201 AS ResultStatus, 'Onboarding created successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Onboarding
            SET Title           = ISNULL(@Title,          Title),
                OnboardingDate  = ISNULL(@OnboardingDate, OnboardingDate),
                EndDate         = @EndDate,
                StartTime       = ISNULL(@StartTime,      StartTime),
                EndTime         = ISNULL(@EndTime,        EndTime),
                IsAllDay        = ISNULL(@IsAllDay,       IsAllDay),
                IsMultiDay      = ISNULL(@IsMultiDay,     IsMultiDay),
                RepeatPattern   = ISNULL(@RepeatPattern,  RepeatPattern),
                CandidateId     = @CandidateId,
                JobId           = @JobId,
                DepartmentName  = ISNULL(@DepartmentName, DepartmentName),
                [Description]   = ISNULL(@Description,   [Description]),
                UpdatedBy       = @UserActionBy,
                UpdatedFrom     = @SourceFrom,
                UpdatedDate     = GETDATE()
            WHERE OnboardingId = @OnboardingId AND IsDeleted = 0;

            COMMIT TRANSACTION;
            SELECT 200 AS ResultStatus, 'Onboarding updated successfully' AS ResultMessage;
        END

        SELECT OnboardingId, Title, OnboardingDate, EndDate, StartTime, EndTime,
               IsAllDay, IsMultiDay, RepeatPattern,
               CandidateId, JobId, DepartmentName, [Description], IsDeleted,
               CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, CreatedFrom, UpdatedFrom
        FROM Tracket_Master_Onboarding
        WHERE OnboardingId = @OnboardingId;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 3d. USP_AddEditDeadline
CREATE OR ALTER PROCEDURE [dbo].[USP_AddEditDeadline]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @DeadlineId    INT,
            @Guid          UNIQUEIDENTIFIER,
            @Title         NVARCHAR(200),
            @DeadlineDate  DATETIME,
            @EndDate       DATETIME,
            @StartTime     NVARCHAR(10),
            @EndTime       NVARCHAR(10),
            @IsAllDay      BIT,
            @IsMultiDay    BIT,
            @RepeatPattern NVARCHAR(100),
            @RepeatTypeId  INT,
            @RelatedTo     NVARCHAR(100),
            @RelatedToId   INT,
            @CandidateId   BIGINT,
            @JobId         BIGINT,
            @EmployeeId    BIGINT,
            @Description   NVARCHAR(MAX),
            @UserActionBy  NVARCHAR(100),
            @SourceFrom    NVARCHAR(100);

    DECLARE @ResultStatus  INT           = 200;
    DECLARE @ResultMessage NVARCHAR(250) = 'Deadline saved successfully';

    BEGIN TRY
        SELECT
            @DeadlineId    = TRY_CAST(JSON_VALUE(@JsonData, '$.deadlineId') AS INT),
            @Guid          = TRY_CONVERT(UNIQUEIDENTIFIER, JSON_VALUE(@JsonData, '$.id')),
            @Title         = JSON_VALUE(@JsonData, '$.title'),
            @DeadlineDate  = TRY_CAST(JSON_VALUE(@JsonData, '$.deadlineDate') AS DATETIME),
            @EndDate       = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.endDate'), JSON_VALUE(@JsonData, '$.EndDate')) AS DATETIME),
            @StartTime     = JSON_VALUE(@JsonData, '$.startTime'),
            @EndTime       = JSON_VALUE(@JsonData, '$.endTime'),
            @IsAllDay      = ISNULL(TRY_CAST(JSON_VALUE(@JsonData, '$.isAllDay')  AS BIT), 0),
            @IsMultiDay    = ISNULL(TRY_CAST(JSON_VALUE(@JsonData, '$.isMultiDay') AS BIT), 0),
            @RepeatPattern = JSON_VALUE(@JsonData, '$.repeatPattern'),
            @RepeatTypeId  = TRY_CAST(JSON_VALUE(@JsonData, '$.repeatTypeId') AS INT),
            @RelatedTo     = JSON_VALUE(@JsonData, '$.relatedTo'),
            @RelatedToId   = TRY_CAST(JSON_VALUE(@JsonData, '$.relatedToId') AS INT),
            @CandidateId   = TRY_CAST(JSON_VALUE(@JsonData, '$.candidateId') AS BIGINT),
            @JobId         = TRY_CAST(JSON_VALUE(@JsonData, '$.jobId')        AS BIGINT),
            @EmployeeId    = TRY_CAST(JSON_VALUE(@JsonData, '$.employeeId')   AS BIGINT),
            @Description   = JSON_VALUE(@JsonData, '$.description'),
            @UserActionBy  = ISNULL(JSON_VALUE(@JsonData, '$.userActionBy'), 'System'),
            @SourceFrom    = ISNULL(JSON_VALUE(@JsonData, '$.sourceFrom'),    'Web');

        IF (ISNULL(@DeadlineId, 0) = 0 AND @Guid IS NOT NULL)
            SELECT @DeadlineId = DeadlineId FROM Tracket_Master_Deadline WHERE Guid = @Guid;

        IF ISNULL(@DeadlineId, 0) = 0
        BEGIN
            INSERT INTO Tracket_Master_Deadline
                (Guid, Title, DeadlineDate, EndDate, StartTime, EndTime, IsAllDay, IsMultiDay,
                 RepeatPattern, RepeatTypeId, RelatedTo, RelatedToId,
                 CandidateId, JobId, EmployeeId, [Description],
                 CreatedBy, CreatedDate, SourceFrom, IsDeleted)
            VALUES
                (ISNULL(@Guid, NEWID()), @Title, @DeadlineDate, @EndDate, @StartTime, @EndTime, @IsAllDay, @IsMultiDay,
                 @RepeatPattern, @RepeatTypeId, @RelatedTo, @RelatedToId,
                 @CandidateId, @JobId, @EmployeeId, @Description,
                 @UserActionBy, GETDATE(), @SourceFrom, 0);

            SET @DeadlineId    = SCOPE_IDENTITY();
            SET @ResultStatus  = 201;
            SET @ResultMessage = 'Deadline added successfully';
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Deadline
            SET Title         = @Title,
                DeadlineDate  = @DeadlineDate,
                EndDate       = @EndDate,
                StartTime     = @StartTime,
                EndTime       = @EndTime,
                IsAllDay      = @IsAllDay,
                IsMultiDay    = @IsMultiDay,
                RepeatPattern = @RepeatPattern,
                RepeatTypeId  = @RepeatTypeId,
                RelatedTo     = @RelatedTo,
                RelatedToId   = @RelatedToId,
                CandidateId   = @CandidateId,
                JobId         = @JobId,
                EmployeeId    = @EmployeeId,
                [Description] = @Description,
                UpdatedBy     = @UserActionBy,
                UpdatedDate   = GETDATE(),
                SourceFrom    = @SourceFrom
            WHERE DeadlineId = @DeadlineId;

            SET @ResultStatus  = 200;
            SET @ResultMessage = 'Deadline updated successfully';
        END

        SELECT @ResultStatus AS ResultStatus, @ResultMessage AS ResultMessage;

        SELECT CAST(Guid AS NVARCHAR(36)) AS id,
               DeadlineId, Title, DeadlineDate, EndDate, StartTime, EndTime,
               IsAllDay, IsMultiDay, RepeatPattern, RepeatTypeId,
               RelatedTo, RelatedToId, CandidateId, JobId, EmployeeId,
               [Description], CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, SourceFrom
        FROM Tracket_Master_Deadline
        WHERE DeadlineId = @DeadlineId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 3e. Usp_AddEditMeeting
CREATE OR ALTER PROCEDURE [dbo].[Usp_AddEditMeeting]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @MeetingId     BIGINT,
            @Title         NVARCHAR(200),
            @MeetingDate   DATE,
            @EndDate       DATETIME,
            @StartTime     TIME,
            @EndTime       TIME,
            @IsAllDay      BIT,
            @IsMultiDay    BIT,
            @RepeatPattern NVARCHAR(50),
            @Attendees     NVARCHAR(MAX),
            @MeetingLink   NVARCHAR(500),
            @CandidateId   BIGINT,
            @JobId         BIGINT,
            @Description   NVARCHAR(MAX),
            @UserActionBy  NVARCHAR(800),
            @SourceFrom    NVARCHAR(800);

    SELECT
        @MeetingId     = ISNULL(JSON_VALUE(@JsonData, '$.meetingId'),     JSON_VALUE(@JsonData, '$.MeetingId')),
        @Title         = ISNULL(JSON_VALUE(@JsonData, '$.title'),         JSON_VALUE(@JsonData, '$.Title')),
        @MeetingDate   = ISNULL(JSON_VALUE(@JsonData, '$.meetingDate'),   JSON_VALUE(@JsonData, '$.MeetingDate')),
        @EndDate       = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.endDate'), JSON_VALUE(@JsonData, '$.EndDate')) AS DATETIME),
        @StartTime     = ISNULL(JSON_VALUE(@JsonData, '$.startTime'),     JSON_VALUE(@JsonData, '$.StartTime')),
        @EndTime       = ISNULL(JSON_VALUE(@JsonData, '$.endTime'),       JSON_VALUE(@JsonData, '$.EndTime')),
        @IsAllDay      = ISNULL(CAST(JSON_VALUE(@JsonData, '$.isAllDay')  AS BIT), 0),
        @IsMultiDay    = ISNULL(CAST(JSON_VALUE(@JsonData, '$.isMultiDay') AS BIT), 0),
        @RepeatPattern = ISNULL(JSON_VALUE(@JsonData, '$.repeatPattern'), JSON_VALUE(@JsonData, '$.RepeatPattern')),
        @Attendees     = ISNULL(JSON_VALUE(@JsonData, '$.attendees'),     JSON_VALUE(@JsonData, '$.Attendees')),
        @MeetingLink   = ISNULL(JSON_VALUE(@JsonData, '$.meetingLink'),   JSON_VALUE(@JsonData, '$.MeetingLink')),
        @CandidateId   = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.candidateId'), JSON_VALUE(@JsonData, '$.CandidateId')) AS BIGINT),
        @JobId         = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.jobId'),        JSON_VALUE(@JsonData, '$.JobId'))        AS BIGINT),
        @Description   = ISNULL(JSON_VALUE(@JsonData, '$.description'),   JSON_VALUE(@JsonData, '$.Description')),
        @UserActionBy  = ISNULL(JSON_VALUE(@JsonData, '$.userActionBy'), 'System'),
        @SourceFrom    = ISNULL(ISNULL(JSON_VALUE(@JsonData, '$.sourceFrom'), JSON_VALUE(@JsonData, '$.SourceFrom')), 'Web_Portal');

    BEGIN TRY
        BEGIN TRANSACTION;

        IF ISNULL(@MeetingId, 0) = 0
        BEGIN
            INSERT INTO Tracket_Master_Meeting
                (Title, MeetingDate, EndDate, StartTime, EndTime, IsAllDay, IsMultiDay,
                 RepeatPattern, Attendees, MeetingLink, CandidateId, JobId, [Description],
                 CreatedBy, CreatedFrom, CreatedDate, IsDeleted)
            VALUES
                (@Title, @MeetingDate, @EndDate, @StartTime, @EndTime, @IsAllDay, @IsMultiDay,
                 @RepeatPattern, @Attendees, @MeetingLink, @CandidateId, @JobId, @Description,
                 @UserActionBy, @SourceFrom, GETDATE(), 0);

            SET @MeetingId = SCOPE_IDENTITY();
            COMMIT TRANSACTION;
            SELECT 201 AS ResultStatus, 'Meeting created successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            UPDATE Tracket_Master_Meeting
            SET Title         = ISNULL(@Title,         Title),
                MeetingDate   = ISNULL(@MeetingDate,   MeetingDate),
                EndDate       = @EndDate,
                StartTime     = ISNULL(@StartTime,     StartTime),
                EndTime       = ISNULL(@EndTime,       EndTime),
                IsAllDay      = ISNULL(@IsAllDay,      IsAllDay),
                IsMultiDay    = ISNULL(@IsMultiDay,    IsMultiDay),
                RepeatPattern = ISNULL(@RepeatPattern, RepeatPattern),
                Attendees     = ISNULL(@Attendees,     Attendees),
                MeetingLink   = ISNULL(@MeetingLink,   MeetingLink),
                CandidateId   = @CandidateId,
                JobId         = @JobId,
                [Description] = ISNULL(@Description,  [Description]),
                UpdatedBy     = @UserActionBy,
                UpdatedFrom   = @SourceFrom,
                UpdatedDate   = GETDATE()
            WHERE MeetingId = @MeetingId AND IsDeleted = 0;

            COMMIT TRANSACTION;
            SELECT 200 AS ResultStatus, 'Meeting updated successfully' AS ResultMessage;
        END

        SELECT MeetingId, Title, MeetingDate, EndDate, StartTime, EndTime,
               IsAllDay, IsMultiDay, RepeatPattern,
               Attendees, MeetingLink, CandidateId, JobId, [Description], IsDeleted,
               CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, CreatedFrom, UpdatedFrom
        FROM Tracket_Master_Meeting
        WHERE MeetingId = @MeetingId;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- ============================================================
-- STEP 4: UPDATE GetById procedures to return EndDate
-- ============================================================

-- 4a. USP_GetAppointmentById (already uses SELECT a.* so no change needed)
-- 4b. USP_GetTodoById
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
                TodoId, Title, TodoDate, EndDate, StartTime, EndTime,
                IsAllDay, IsMultiDay, RepeatPattern, [Priority],
                CandidateId, RelatedJobId, [Description], IsDeleted,
                CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, CreatedFrom, UpdatedFrom
            FROM Todo
            WHERE TodoId = @Id AND ISNULL(IsDeleted, 0) = 0;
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

-- 4c. Usp_GetOnboardingById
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
                OnboardingId, Title, OnboardingDate, EndDate, StartTime, EndTime,
                IsAllDay, IsMultiDay, RepeatPattern,
                CandidateId, JobId, DepartmentName, [Description],
                CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, CreatedFrom, UpdatedFrom, IsDeleted
            FROM Tracket_Master_Onboarding
            WHERE OnboardingId = @Id AND ISNULL(IsDeleted, 0) = 0;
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

-- 4d. USP_GetDeadlineById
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
                d.SourceFrom
            FROM Tracket_Master_Deadline d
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

-- 4e. USP_GetMeetingById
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
                MeetingId, Title, MeetingDate, EndDate, StartTime, EndTime,
                IsAllDay, IsMultiDay, RepeatPattern,
                Attendees, MeetingLink, CandidateId, JobId, [Description],
                CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, CreatedFrom, UpdatedFrom
            FROM Tracket_Master_Meeting
            WHERE MeetingId = @Id AND ISNULL(IsDeleted, 0) = 0;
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

PRINT 'Migration complete: EndDate added to all calendar event tables and stored procedures updated.';
