USE [Job Recruitment]
GO

IF NOT EXISTS (
    SELECT 1 
    FROM sys.columns 
    WHERE object_id = OBJECT_ID('Tracket_Master_Interview') 
      AND name = 'EndDate'
)
BEGIN
    ALTER TABLE Tracket_Master_Interview ADD EndDate DATETIME NULL;
END
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 1. Update USP_GetInterviewById to return numeric CandidateId and JobId
CREATE OR ALTER PROCEDURE [dbo].[USP_GetInterviewById]
    @Guid UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @InterviewId INT = NULL;

    -- Resolve InterviewId using Guid only
    SELECT TOP 1 
        @InterviewId = InterviewId
    FROM Tracket_Master_Interview
    WHERE Guid = @Guid;

    BEGIN TRY
        IF @InterviewId IS NOT NULL
        BEGIN
            -- Result Status
            SELECT 
                200 AS ResultStatus,
                'Success' AS ResultMessage;

            -- Table 1: Interview Details
            SELECT 
                i.*,
                CAST(i.Guid AS NVARCHAR(36)) AS id
            FROM Tracket_Master_Interview i
            WHERE i.InterviewId = @InterviewId;

            -- Table 2: Repeat Types
            SELECT 'None' AS Id, 'None' AS Name
            UNION ALL
            SELECT 'Daily', 'Daily'
            UNION ALL
            SELECT 'Weekly', 'Weekly'
            UNION ALL
            SELECT 'Monthly', 'Monthly';

            -- Table 3: Locations
            SELECT 
                CAST(Guid AS NVARCHAR(36)) AS Id,
                LocationName AS Name
            FROM Tracket_Master_Location
            WHERE ISNULL(IsDeleted, 0) = 0
            ORDER BY LocationName;

            -- Table 4: Candidates (Return CandidateId instead of Guid)
            SELECT 
                CandidateId AS Id,
                FirstName + ' ' + ISNULL(LastName, '') AS Name
            FROM Tracket_Master_Candidate
            WHERE ISNULL(IsDeleted, 0) = 0
            ORDER BY FirstName, LastName;

            -- Table 5: Jobs (Return JobId instead of Guid)
            SELECT 
                JobId AS Id,
                JobTitle AS Name
            FROM Tracket_Master_Job
            WHERE ISNULL(IsDeleted, 0) = 0
            ORDER BY JobTitle;

            -- Table 6: Employees/Interviewers
            SELECT CAST(EmployeeId AS NVARCHAR(100)) AS Id, FirstName + ' ' + LastName AS Name 
            FROM Tracket_Master_Employees 
            WHERE IsDeleted = 0 AND IsActive = 1;
        END
        ELSE
        BEGIN
            SELECT 
                404 AS ResultStatus,
                'No record found' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 
            500 AS ResultStatus,
            ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 2. Update usp_GetInterviewLookupsDDL to return numeric CandidateId and JobId
CREATE OR ALTER PROCEDURE [dbo].[usp_GetInterviewLookupsDDL]
AS
BEGIN
    SET NOCOUNT ON;

    -- Result Set 0: Result Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Result Set 1: RepeatTypes
    SELECT 'None' AS Id, 'None' AS Name
    UNION ALL SELECT 'Daily' AS Id, 'Daily' AS Name
    UNION ALL SELECT 'Weekly' AS Id, 'Weekly' AS Name
    UNION ALL SELECT 'Monthly' AS Id, 'Monthly' AS Name;

    -- Result Set 2: Locations
    SELECT CAST(Guid AS NVARCHAR(36)) AS Id, LocationName AS Name 
    FROM Tracket_Master_Location 
    WHERE IsDeleted = 0;

    -- Result Set 3: Candidates (Return CandidateId instead of Guid)
    SELECT CandidateId AS Id, FirstName + ' ' + LastName AS Name 
    FROM Tracket_Master_Candidate 
    WHERE IsDeleted = 0;

    -- Result Set 4: Jobs (Return JobId instead of Guid)
    SELECT JobId AS Id, JobTitle AS Name 
    FROM Tracket_Master_job 
    WHERE IsDeleted = 0;

    -- Result Set 5: Employees/Interviewers
    SELECT CAST(EmployeeId AS NVARCHAR(100)) AS Id, FirstName + ' ' + LastName AS Name 
    FROM Tracket_Master_Employees 
    WHERE IsDeleted = 0 AND IsActive = 1;
END
GO

-- 3. Update USP_AddEditInterview to return numeric CandidateId and JobId
CREATE OR ALTER PROCEDURE [dbo].[USP_AddEditInterview]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @InterviewId INT, 
            @GuidStr NVARCHAR(36), 
            @Title NVARCHAR(255), 
            @InterviewDate DATETIME, 
            @EndDate DATETIME, 
            @StartTime NVARCHAR(50), 
            @EndTime NVARCHAR(50), 
            @IsAllDay BIT, 
            @IsMultiDay BIT, 
            @RepeatPattern NVARCHAR(100), 
            @CandidateId BIGINT, 
            @JobId BIGINT, 
            @InterviewerId BIGINT, 
            @Location NVARCHAR(MAX), 
            @Description NVARCHAR(MAX), 
            @UserActionBy NVARCHAR(100), 
            @SourceFrom NVARCHAR(100);

    -- 1. Parse JSON Input
    SELECT 
        @InterviewId = interviewId, 
        @GuidStr = id, 
        @Title = title, 
        @InterviewDate = interviewDate, 
        @EndDate = endDate, 
        @StartTime = startTime, 
        @EndTime = endTime, 
        @IsAllDay = isAllDay, 
        @IsMultiDay = isMultiDay, 
        @RepeatPattern = repeatPattern, 
        @CandidateId = candidateId, 
        @JobId = jobId, 
        @InterviewerId = interviewerId, 
        @Location = location, 
        @Description = description, 
        @UserActionBy = userActionBy, 
        @SourceFrom = sourceFrom
    FROM OPENJSON(@JsonData)
    WITH (
        interviewId INT, id NVARCHAR(36), title NVARCHAR(255), interviewDate DATETIME, endDate DATETIME, 
        startTime NVARCHAR(50), endTime NVARCHAR(50), isAllDay BIT, isMultiDay BIT, 
        repeatPattern NVARCHAR(100), candidateId BIGINT, jobId BIGINT, interviewerId BIGINT, 
        location NVARCHAR(MAX), description NVARCHAR(MAX), userActionBy NVARCHAR(100), sourceFrom NVARCHAR(100)
    );

    -- CRITICAL FIX: Prevent NULL Insert Crash
    SET @InterviewDate = ISNULL(@InterviewDate, GETDATE());

    -- 2. Update or Insert Logic
    IF EXISTS (SELECT 1 FROM Tracket_Master_Interview WHERE InterviewId = @InterviewId OR Guid = TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER))
    BEGIN
        -- Update Case
        UPDATE Tracket_Master_Interview
        SET Title = ISNULL(@Title, Title),
            InterviewDate = ISNULL(@InterviewDate, InterviewDate),
            EndDate = ISNULL(@EndDate, EndDate),
            StartTime = ISNULL(@StartTime, StartTime),
            EndTime = ISNULL(@EndTime, EndTime),
            IsAllDay = ISNULL(@IsAllDay, IsAllDay),
            IsMultiDay = ISNULL(@IsMultiDay, IsMultiDay),
            RepeatPattern = ISNULL(@RepeatPattern, RepeatPattern),
            CandidateId = ISNULL(@CandidateId, CandidateId),
            JobId = ISNULL(@JobId, JobId),
            InterviewerId = ISNULL(@InterviewerId, InterviewerId),
            Location = ISNULL(@Location, Location),
            Description = ISNULL(@Description, Description),
            UpdatedBy = @UserActionBy,
            UpdatedDate = GETDATE(),
            UpdatedFrom = @SourceFrom
        WHERE InterviewId = @InterviewId OR Guid = TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER);
        
        -- Get the ID for the final select
        SELECT TOP 1 @InterviewId = InterviewId FROM Tracket_Master_Interview 
        WHERE InterviewId = @InterviewId OR Guid = TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER);
    END
    ELSE
    BEGIN
        -- Insert Case
        DECLARE @NewGuid UNIQUEIDENTIFIER = NEWID();
        INSERT INTO Tracket_Master_Interview (
            Guid, Title, InterviewDate, EndDate, StartTime, EndTime, IsAllDay, IsMultiDay, 
            RepeatPattern, CandidateId, JobId, InterviewerId, Location, Description, CreatedBy, CreatedDate, CreatedFrom
        )
        VALUES (
            @NewGuid, @Title, @InterviewDate, @EndDate, @StartTime, @EndTime, 
            ISNULL(@IsAllDay, 0), ISNULL(@IsMultiDay, 0), @RepeatPattern, 
            @CandidateId, @JobId, @InterviewerId, @Location, @Description, @UserActionBy, GETDATE(), @SourceFrom
        );
        SET @InterviewId = SCOPE_IDENTITY();
    END

    -- 3. FINAL OUTPUT (Relational format for C# service)
    -- Table 0: Result Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Interview Details
    SELECT 
        i.*, 
        CAST(i.Guid AS NVARCHAR(36)) AS id
    FROM Tracket_Master_Interview i
    WHERE i.InterviewId = @InterviewId;
END
GO
