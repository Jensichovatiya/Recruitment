-- ============================================================
-- CALENDAR EVENT CONTEXT MIGRATION
-- Adds CandidateId / JobId support to all calendar event types
-- Run this script once against [Job Recruitment] database
-- ============================================================

-- ============================================================
-- STEP 1: ALTER TABLES (add missing columns)
-- ============================================================

-- Todo: add CandidateId
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Todo' AND COLUMN_NAME='CandidateId')
    ALTER TABLE [dbo].[Todo] ADD CandidateId BIGINT NULL;
GO

-- Meeting: add CandidateId and JobId
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Tracket_Master_Meeting' AND COLUMN_NAME='CandidateId')
    ALTER TABLE [dbo].[Tracket_Master_Meeting] ADD CandidateId BIGINT NULL;
GO
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Tracket_Master_Meeting' AND COLUMN_NAME='JobId')
    ALTER TABLE [dbo].[Tracket_Master_Meeting] ADD JobId BIGINT NULL;
GO

-- Onboarding: add JobId
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Tracket_Master_Onboarding' AND COLUMN_NAME='JobId')
    ALTER TABLE [dbo].[Tracket_Master_Onboarding] ADD JobId BIGINT NULL;
GO

-- Deadline: add JobId
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='Tracket_Master_Deadline' AND COLUMN_NAME='JobId')
    ALTER TABLE [dbo].[Tracket_Master_Deadline] ADD JobId BIGINT NULL;
GO

-- ============================================================
-- STEP 2: ALTER PROCEDURES
-- ============================================================

-- ============================================================
-- 1. usp_GetAppointmentLookupsDDL
--    Fix: return numeric CandidateId / JobId instead of GUIDs
-- ============================================================
ALTER PROCEDURE [dbo].[usp_GetAppointmentLookupsDDL]
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        -- Table 1: RepeatTypes
        SELECT Id, Name
        FROM Tracket_Master_GeneralMaster
        WHERE Category = 'RepeatType' AND IsActive = 1 AND ISNULL(IsDeleted, 0) = 0
        ORDER BY SortOrder ASC, Name ASC;

        -- Table 2: Locations
        SELECT Id, Name
        FROM Tracket_Master_GeneralMaster
        WHERE Category = 'InterviewLocation' AND IsActive = 1 AND ISNULL(IsDeleted, 0) = 0
        ORDER BY SortOrder ASC, Name ASC;

        -- Table 3: Candidates (numeric CandidateId)
        SELECT CandidateId AS Id, FirstName + ' ' + LastName AS Name
        FROM Tracket_Master_Candidate
        WHERE ISNULL(IsDeleted, 0) = 0
        ORDER BY FirstName ASC, LastName ASC;

        -- Table 4: Jobs (numeric JobId)
        SELECT JobId AS Id, JobTitle AS Name
        FROM Tracket_Master_job
        WHERE ISNULL(IsDeleted, 0) = 0
        ORDER BY JobTitle ASC;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- ============================================================
-- 2. Usp_GetAppointmentById  (no change needed - already uses a.*)
--    Keeping here as confirmation, no ALTER needed
-- ============================================================

-- ============================================================
-- 3. Usp_AddEditAppointment  (no change needed - already handles CandidateId/JobId)
-- ============================================================

-- ============================================================
-- 4. USP_GetTodoById
--    Fix: add CandidateId to SELECT
-- ============================================================
ALTER PROCEDURE [dbo].[USP_GetTodoById]
    @Id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF EXISTS (SELECT 1 FROM Todo WHERE TodoId = @Id AND ISNULL(IsDeleted, 0) = 0)
        BEGIN
            SELECT 200 AS ResultStatus, 'Todo fetched successfully' AS ResultMessage;
            SELECT
                TodoId, Title, TodoDate, StartTime, EndTime,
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

-- ============================================================
-- 5. USP_AddEditTodo
--    Fix: add CandidateId variable, parse from JSON, INSERT/UPDATE
-- ============================================================
ALTER PROCEDURE [dbo].[USP_AddEditTodo]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @TodoId      BIGINT,
            @Title       NVARCHAR(500),
            @TodoDate    DATETIME,
            @StartTime   NVARCHAR(50),
            @EndTime     NVARCHAR(50),
            @IsAllDay    BIT,
            @IsMultiDay  BIT,
            @RepeatPattern NVARCHAR(100),
            @Priority    NVARCHAR(50),
            @CandidateId BIGINT,
            @RelatedJobId BIGINT,
            @Description NVARCHAR(MAX),
            @UserActionBy NVARCHAR(1600),
            @SourceFrom  NVARCHAR(1600);

    SELECT
        @TodoId       = ISNULL(JSON_VALUE(@JsonData, '$.todoId'),       JSON_VALUE(@JsonData, '$.TodoId')),
        @Title        = ISNULL(JSON_VALUE(@JsonData, '$.title'),        JSON_VALUE(@JsonData, '$.Title')),
        @TodoDate     = ISNULL(JSON_VALUE(@JsonData, '$.todoDate'),     JSON_VALUE(@JsonData, '$.TodoDate')),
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
                (Title, TodoDate, StartTime, EndTime, IsAllDay, IsMultiDay,
                 RepeatPattern, [Priority], CandidateId, RelatedJobId, [Description],
                 CreatedBy, CreatedFrom, CreatedDate, IsDeleted)
            VALUES
                (@Title, @TodoDate, @StartTime, @EndTime, @IsAllDay, @IsMultiDay,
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

        SELECT TodoId, Title, TodoDate, StartTime, EndTime,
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

-- ============================================================
-- 6. usp_GetTodoLookupsDDL
--    Fix: add Candidates as Table 4
-- ============================================================
ALTER PROCEDURE [dbo].[usp_GetTodoLookupsDDL]
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Todo lookups fetched successfully' AS ResultMessage;

        -- Table 1: RepeatTypes
        SELECT Id, Name
        FROM Tracket_Master_GeneralMaster
        WHERE Category = 'RepeatType' AND IsActive = 1 AND ISNULL(IsDeleted, 0) = 0
        ORDER BY SortOrder ASC, Name ASC;

        -- Table 2: Priority Types
        SELECT Id, Name
        FROM Tracket_Master_GeneralMaster
        WHERE Category = 'PriorityType' AND IsActive = 1 AND ISNULL(IsDeleted, 0) = 0
        ORDER BY SortOrder ASC, Name ASC;

        -- Table 3: Jobs
        SELECT JobId AS Id, JobTitle AS Name
        FROM Tracket_Master_Job
        WHERE ISNULL(IsDeleted, 0) = 0
        ORDER BY JobTitle ASC;

        -- Table 4: Candidates
        SELECT CandidateId AS Id, FirstName + ' ' + LastName AS Name
        FROM Tracket_Master_Candidate
        WHERE ISNULL(IsDeleted, 0) = 0
        ORDER BY FirstName ASC, LastName ASC;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- ============================================================
-- 7. Usp_GetOnboardingById
--    Fix: add JobId to SELECT
-- ============================================================
ALTER PROCEDURE [dbo].[Usp_GetOnboardingById]
    @Id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF EXISTS (SELECT 1 FROM Tracket_Master_Onboarding WHERE OnboardingId = @Id AND ISNULL(IsDeleted, 0) = 0)
        BEGIN
            SELECT 200 AS ResultStatus, 'Onboarding fetched successfully' AS ResultMessage;
            SELECT
                OnboardingId, Title, OnboardingDate, StartTime, EndTime,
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

-- ============================================================
-- 8. USP_AddEditOnboarding
--    Fix: add JobId variable, parse from JSON, INSERT/UPDATE
-- ============================================================
ALTER PROCEDURE [dbo].[USP_AddEditOnboarding]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @OnboardingId  BIGINT,
            @Title         NVARCHAR(200),
            @OnboardingDate DATE,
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
                (Title, OnboardingDate, StartTime, EndTime, IsAllDay, IsMultiDay,
                 RepeatPattern, CandidateId, JobId, DepartmentName, [Description],
                 CreatedBy, CreatedFrom, CreatedDate, IsDeleted)
            VALUES
                (@Title, @OnboardingDate, @StartTime, @EndTime, @IsAllDay, @IsMultiDay,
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

        SELECT OnboardingId, Title, OnboardingDate, StartTime, EndTime,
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

-- ============================================================
-- 9. usp_GetOnboardingLookupsDDL
--    Fix: add Candidates (Table 4) and Jobs (Table 5)
-- ============================================================
ALTER PROCEDURE [dbo].[usp_GetOnboardingLookupsDDL]
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Lookups fetched successfully' AS ResultMessage;

        -- Table 1: RepeatTypes
        SELECT Id, Name
        FROM Tracket_Master_GeneralMaster
        WHERE Category = 'RepeatType' AND IsActive = 1 AND ISNULL(IsDeleted, 0) = 0
        ORDER BY SortOrder ASC, Name ASC;

        -- Table 2: Employees (NewHires)
        SELECT EmployeeId AS Id, FirstName + ' ' + LastName AS Name
        FROM Tracket_Master_Employees
        WHERE ISNULL(IsDeleted, 0) = 0 AND IsActive = 1
        ORDER BY FirstName ASC, LastName ASC;

        -- Table 3: Departments
        SELECT DepartmentId AS Id, DepartmentName AS Name
        FROM Tracket_Master_Department
        WHERE IsActive = 1 AND ISNULL(IsDeleted, 0) = 0
        ORDER BY DepartmentName ASC;

        -- Table 4: Candidates
        SELECT CandidateId AS Id, FirstName + ' ' + LastName AS Name
        FROM Tracket_Master_Candidate
        WHERE ISNULL(IsDeleted, 0) = 0
        ORDER BY FirstName ASC, LastName ASC;

        -- Table 5: Jobs
        SELECT JobId AS Id, JobTitle AS Name
        FROM Tracket_Master_job
        WHERE ISNULL(IsDeleted, 0) = 0
        ORDER BY JobTitle ASC;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- ============================================================
-- 10. USP_GetDeadlineById
--     Fix: add JobId to SELECT (CandidateId already present)
-- ============================================================
ALTER PROCEDURE [dbo].[USP_GetDeadlineById]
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

-- ============================================================
-- 11. USP_AddEditDeadline
--     Fix: add JobId variable, parse from JSON, INSERT/UPDATE
-- ============================================================
ALTER PROCEDURE [dbo].[USP_AddEditDeadline]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @DeadlineId    INT,
            @Guid          UNIQUEIDENTIFIER,
            @Title         NVARCHAR(200),
            @DeadlineDate  DATETIME,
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
                (Guid, Title, DeadlineDate, StartTime, EndTime, IsAllDay, IsMultiDay,
                 RepeatPattern, RepeatTypeId, RelatedTo, RelatedToId,
                 CandidateId, JobId, EmployeeId, [Description],
                 CreatedBy, CreatedDate, SourceFrom, IsDeleted)
            VALUES
                (ISNULL(@Guid, NEWID()), @Title, @DeadlineDate, @StartTime, @EndTime, @IsAllDay, @IsMultiDay,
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
               DeadlineId, Title, DeadlineDate, StartTime, EndTime,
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

-- ============================================================
-- 12. usp_GetDeadlineLookupsDDL
--     Fix: add Jobs as Table 4
-- ============================================================
ALTER PROCEDURE [dbo].[usp_GetDeadlineLookupsDDL]
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        -- Table 1: RepeatTypes
        SELECT Id, Name
        FROM Tracket_Master_GeneralMaster
        WHERE Category = 'RepeatType' AND IsActive = 1 AND ISNULL(IsDeleted, 0) = 0
        ORDER BY SortOrder ASC, Name ASC;

        -- Table 2: RelatedTo Options
        SELECT Id, Name
        FROM Tracket_Master_GeneralMaster
        WHERE Category = 'DeadlineRelatedTo' AND IsActive = 1 AND ISNULL(IsDeleted, 0) = 0
        ORDER BY SortOrder ASC, Name ASC;

        -- Table 3: Candidates
        SELECT CandidateId AS Id, FirstName + ' ' + LastName AS Name
        FROM Tracket_Master_Candidate
        WHERE ISNULL(IsDeleted, 0) = 0
        ORDER BY FirstName ASC, LastName ASC;

        -- Table 4: Jobs
        SELECT JobId AS Id, JobTitle AS Name
        FROM Tracket_Master_job
        WHERE ISNULL(IsDeleted, 0) = 0
        ORDER BY JobTitle ASC;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- ============================================================
-- 13. USP_GetMeetingById
--     Fix: add CandidateId and JobId to SELECT
-- ============================================================
ALTER PROCEDURE [dbo].[USP_GetMeetingById]
    @Id BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF EXISTS (SELECT 1 FROM Tracket_Master_Meeting WHERE MeetingId = @Id AND ISNULL(IsDeleted, 0) = 0)
        BEGIN
            SELECT 200 AS ResultStatus, 'Meeting fetched successfully' AS ResultMessage;
            SELECT
                MeetingId, Title, MeetingDate, StartTime, EndTime,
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

-- ============================================================
-- 14. Usp_AddEditMeeting
--     Fix: add CandidateId and JobId variable, parse, INSERT/UPDATE
-- ============================================================
ALTER PROCEDURE [dbo].[Usp_AddEditMeeting]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @MeetingId     BIGINT,
            @Title         NVARCHAR(200),
            @MeetingDate   DATE,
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
                (Title, MeetingDate, StartTime, EndTime, IsAllDay, IsMultiDay,
                 RepeatPattern, Attendees, MeetingLink, CandidateId, JobId, [Description],
                 CreatedBy, CreatedFrom, CreatedDate, IsDeleted)
            VALUES
                (@Title, @MeetingDate, @StartTime, @EndTime, @IsAllDay, @IsMultiDay,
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

        SELECT MeetingId, Title, MeetingDate, StartTime, EndTime,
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
-- 15. usp_GetMeetingLookupsDDL
--     Fix: add Candidates (Table 2) and Jobs (Table 3)
-- ============================================================
ALTER PROCEDURE [dbo].[usp_GetMeetingLookupsDDL]
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Lookups fetched successfully' AS ResultMessage;

        -- Table 1: RepeatTypes
        SELECT Id, Name
        FROM Tracket_Master_GeneralMaster
        WHERE Category = 'RepeatType' AND IsActive = 1 AND ISNULL(IsDeleted, 0) = 0
        ORDER BY SortOrder ASC, Name ASC;

        -- Table 2: Candidates
        SELECT CandidateId AS Id, FirstName + ' ' + LastName AS Name
        FROM Tracket_Master_Candidate
        WHERE ISNULL(IsDeleted, 0) = 0
        ORDER BY FirstName ASC, LastName ASC;

        -- Table 3: Jobs
        SELECT JobId AS Id, JobTitle AS Name
        FROM Tracket_Master_job
        WHERE ISNULL(IsDeleted, 0) = 0
        ORDER BY JobTitle ASC;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

PRINT 'Migration complete. All tables and stored procedures updated successfully.';
