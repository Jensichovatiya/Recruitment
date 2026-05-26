-- =============================================
-- Internal Job Management Module Migration
-- =============================================

-- -- 1. Get All Jobs for Dashboard
CREATE OR ALTER PROCEDURE USP_GetAllJobs
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        SELECT 
            j.Guid AS id,
            j.JobId,
            j.JobTitle,
            ISNULL(l.LocationName, j.Location) AS Location,
            ISNULL(d.DepartmentName, j.Department) AS Department,
            ISNULL(et.Name, j.EmploymentType) AS Type,
            CASE 
                WHEN j.PublishToCareerPage = 1 THEN 'Published'
                WHEN j.IsDeleted = 1 THEN 'Closed'
                ELSE 'Draft'
            END AS Status,
            j.PostDate AS PostedDate,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate WHERE JobId = j.JobId AND IsDeleted = 0) AS Applicants,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate c 
             JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
             JOIN Tracket_Master_Stage s ON cs.StageId = s.StageId
             WHERE c.JobId = j.JobId AND s.StageName = 'New Applied' AND cs.IsCurrent = 1) AS NewApplicants,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate c 
             JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
             JOIN Tracket_Master_Stage s ON cs.StageId = s.StageId
             WHERE c.JobId = j.JobId AND s.StageName = 'Shortlisted' AND cs.IsCurrent = 1) AS Shortlisted
        FROM Tracket_Master_job j
        LEFT JOIN Tracket_Master_Location l ON j.LocationId = l.LocationId
        LEFT JOIN Tracket_Master_Department d ON j.DepartmentId = d.DepartmentId
        LEFT JOIN Tracket_Master_GeneralMaster et ON j.EmploymentType = CAST(et.Id AS NVARCHAR(50))
        WHERE j.IsDeleted = 0
        ORDER BY j.PostDate DESC;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE USP_GetJobById
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualJobId BIGINT;
        -- Use TRY_CAST to avoid conversion errors when @Id is not a GUID (e.g., '24')
        SELECT @ActualJobId = JobId FROM Tracket_Master_job 
        WHERE (TRY_CAST(@Id AS UNIQUEIDENTIFIER) IS NOT NULL AND Guid = TRY_CAST(@Id AS UNIQUEIDENTIFIER))
           OR CAST(JobId AS NVARCHAR(100)) = @Id;

        IF @ActualJobId IS NULL
        BEGIN
            SELECT 404 AS ResultStatus, 'Job not found' AS ResultMessage;
            RETURN;
        END

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        SELECT 
            j.Guid AS id,
            j.JobId,
            j.JobTitle,
            ISNULL(l.LocationName, j.Location) AS Location,
            ISNULL(d.DepartmentName, j.Department) AS Department,
            ISNULL(et.Name, j.EmploymentType) AS Type,
            CASE WHEN j.PublishToCareerPage = 1 THEN 'Published' ELSE 'Draft' END AS Status,
            j.PostDate AS PostedDate,
            j.SalaryRange AS Salary,
            j.Experience,
            j.Education,
            j.ClosingDate,
            j.Openings,
            CONCAT(e.FirstName, ' ', e.LastName) AS HiringManager,
            j.JobDescription
        FROM Tracket_Master_job j
        LEFT JOIN Tracket_Master_Location l ON j.LocationId = l.LocationId
        LEFT JOIN Tracket_Master_Department d ON j.DepartmentId = d.DepartmentId
        LEFT JOIN Tracket_Master_GeneralMaster et ON j.EmploymentType = CAST(et.Id AS NVARCHAR(50))
        LEFT JOIN Tracket_Master_Employees e ON j.ManagerId = e.EmployeeId
        WHERE j.JobId = @ActualJobId;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE USP_GetJobPipelineCandidates 
    @JobId NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualJobId BIGINT;
        SELECT @ActualJobId = JobId FROM Tracket_Master_job 
        WHERE (TRY_CAST(@JobId AS UNIQUEIDENTIFIER) IS NOT NULL AND Guid = TRY_CAST(@JobId AS UNIQUEIDENTIFIER))
           OR CAST(JobId AS NVARCHAR(100)) = @JobId;

        -- Create temporary table for single result set
        DECLARE @ResultTable TABLE (
            ResultStatus INT,
            ResultMessage NVARCHAR(MAX),
            CandidateId BIGINT,
            FirstName NVARCHAR(200),
            LastName NVARCHAR(200),
            Email NVARCHAR(200),
            StageName NVARCHAR(200),
            Rating DECIMAL(18,2),
            CreatedDate NVARCHAR(100)
        );

        INSERT INTO @ResultTable (ResultStatus, ResultMessage, CandidateId, FirstName, LastName, Email, StageName, Rating, CreatedDate)
        SELECT 
            200, 'Success',
            c.CandidateId,
            c.FirstName,
            c.LastName,
            c.Email,
            ISNULL(s.StageName, 'New Applied'),
            ISNULL(c.Rating, 0),
            ISNULL(CONVERT(NVARCHAR(20), c.CreatedDate, 120), '')
        FROM Tracket_Master_Candidate c
        LEFT JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId AND ISNULL(cs.IsCurrent, 0) = 1
        LEFT JOIN Tracket_Master_Stage s ON cs.StageId = s.StageId
        WHERE ISNULL(c.IsDeleted, 0) = 0;

        -- Ensure status row if empty
        IF NOT EXISTS (SELECT 1 FROM @ResultTable)
        BEGIN
            INSERT INTO @ResultTable (ResultStatus, ResultMessage) VALUES (200, 'Success');
        END

        SELECT * FROM @ResultTable;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage, NULL AS CandidateId, NULL AS FirstName, NULL AS LastName, NULL AS Email, NULL AS StageName, NULL AS Rating, NULL AS CreatedDate;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE USP_GetJobTimeline  
    @JobId NVARCHAR(100)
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
            ResultStatus INT, 
            ResultMessage NVARCHAR(MAX),
            Type NVARCHAR(50),
            Title NVARCHAR(200),
            Content NVARCHAR(MAX),
            CreatedDate NVARCHAR(50),
            UserName NVARCHAR(200)
        );

        -- Activity Logs
        INSERT INTO @Timeline (ResultStatus, ResultMessage, Type, Title, Content, CreatedDate, UserName)
        SELECT 
            200, 'Success', 'Activity', 'Status Change',
            CONCAT('Candidate ', ISNULL(c.FirstName,''), ' ', ISNULL(c.LastName,''), ' moved to ', ISNULL(s.StageName,'New Applied')),
            ISNULL(CONVERT(NVARCHAR(20), cs.CreatedDate, 120), ''),
            ISNULL(cs.CreatedBy, 'Admin')
        FROM Tracket_Master_Candidate c
        JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
        JOIN Tracket_Master_Stage s ON cs.StageId = s.StageId
        WHERE c.JobId = @ActualJobId;

        -- Notes
        INSERT INTO @Timeline (ResultStatus, ResultMessage, Type, Title, Content, CreatedDate, UserName)
        SELECT 
            200, 'Success', 'Note', 'Note Added',
            ISNULL(n.NoteText,''),
            ISNULL(CONVERT(NVARCHAR(20), n.CreatedDate, 120), ''),
            ISNULL(n.CreatedBy, 'Admin')
        FROM Tracket_Master_CandidateStageNotes n
        JOIN Tracket_Master_Candidate c ON n.CandidateId = c.CandidateId
        WHERE c.JobId = @ActualJobId AND ISNULL(n.IsDeleted, 0) = 0;

        -- If no activity/notes, return a success status row
        IF NOT EXISTS (SELECT 1 FROM @Timeline)
        BEGIN
            INSERT INTO @Timeline (ResultStatus, ResultMessage) VALUES (200, 'Success');
        END

        SELECT * FROM @Timeline ORDER BY CreatedDate DESC;
            
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage, NULL AS Type, NULL AS Title, NULL AS Content, NULL AS CreatedDate, NULL AS UserName;
    END CATCH
END
GO

-- 5. Get Hiring Team
CREATE OR ALTER PROCEDURE USP_GetJobHiringTeam
    @JobId NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualJobId BIGINT;
        SELECT @ActualJobId = JobId FROM Tracket_Master_job 
        WHERE (TRY_CAST(@JobId AS UNIQUEIDENTIFIER) IS NOT NULL AND Guid = TRY_CAST(@JobId AS UNIQUEIDENTIFIER))
           OR CAST(JobId AS NVARCHAR(100)) = @JobId;

        -- Create temporary table to collect everything
        DECLARE @TeamTable TABLE (
            ResultStatus INT,
            ResultMessage NVARCHAR(MAX),
            EmployeeName NVARCHAR(200),
            Designation NVARCHAR(200),
            Email NVARCHAR(200),
            MobileNo NVARCHAR(50)
        );

        INSERT INTO @TeamTable (ResultStatus, ResultMessage, EmployeeName, Designation, Email, MobileNo)
        SELECT 
            200, 'Success',
            CONCAT(e.FirstName, ' ', e.LastName),
            ISNULL(d.DesignationName, 'Member'),
            e.Email,
            e.MobileNo
        FROM Tracket_Master_Employees e
        JOIN Tracket_Job_HiringTeam jht ON e.EmployeeId = jht.EmployeeId
        LEFT JOIN Tracket_Master_Designation d ON e.DesignationId = d.DesignationId
        WHERE jht.JobId = @ActualJobId AND ISNULL(jht.IsDeleted, 0) = 0;

        SELECT * FROM @TeamTable;
            
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage, NULL AS EmployeeName, NULL AS Designation, NULL AS Email, NULL AS MobileNo;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE USP_SeedCandidates
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        -- Declare required stages
        DECLARE @Stages TABLE (StageName NVARCHAR(100));
        INSERT INTO @Stages VALUES ('New Applied'), ('Screening'), ('Design Challenge'), ('Interview'), ('Tests'), ('Hired');

        DECLARE @StageName NVARCHAR(100);
        DECLARE @StageId BIGINT;
        DECLARE @CandidateId BIGINT;

        DECLARE StageCursor CURSOR FOR SELECT StageName FROM @Stages;
        OPEN StageCursor;
        FETCH NEXT FROM StageCursor INTO @StageName;

        WHILE @@FETCH_STATUS = 0
        BEGIN
            -- 1. Check if stage exists
            SELECT @StageId = StageId FROM Tracket_Master_Stage WHERE StageName = @StageName AND ISNULL(IsDeleted, 0) = 0;

            IF @StageId IS NULL
            BEGIN
                -- Create stage
                INSERT INTO Tracket_Master_Stage (StageName, CreatedDate, IsDeleted) VALUES (@StageName, GETDATE(), 0);
                SET @StageId = SCOPE_IDENTITY();
            END

            -- 2. Check if candidates exist in this stage
            IF NOT EXISTS (SELECT 1 FROM Tracket_Master_CandidateStage WHERE StageId = @StageId AND ISNULL(IsCurrent, 0) = 1)
            BEGIN
                -- Insert a candidate
                INSERT INTO Tracket_Master_Candidate (FirstName, LastName, Email, Rating, CreatedDate, IsDeleted, CreatedBy, CreatedFrom)
                VALUES ('Test', REPLACE(@StageName, ' ', ''), 'test.' + LOWER(REPLACE(@StageName, ' ', '')) + '@example.com', 4, GETDATE(), 0, 1, 'System');
                SET @CandidateId = SCOPE_IDENTITY();

                -- Assign to stage
                INSERT INTO Tracket_Master_CandidateStage (CandidateId, StageId, IsCurrent, CreatedDate)
                VALUES (@CandidateId, @StageId, 1, GETDATE());
            END

            SET @StageId = NULL;
            FETCH NEXT FROM StageCursor INTO @StageName;
        END

        CLOSE StageCursor;
        DEALLOCATE StageCursor;

        SELECT 200 AS ResultStatus, 'Candidates seeded successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE USP_SeedJobData
    @JobId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        -- 1. Get an employee ID
        DECLARE @EmployeeId BIGINT;
        SELECT TOP 1 @EmployeeId = EmployeeId FROM Tracket_Master_Employees WHERE ISNULL(IsDeleted, 0) = 0;
        
        IF @EmployeeId IS NULL SET @EmployeeId = 1;

        -- 2. Insert candidate for this job
        DECLARE @CandidateId BIGINT;
        INSERT INTO Tracket_Master_Candidate (FirstName, LastName, Email, Rating, CreatedDate, IsDeleted, CreatedBy, CreatedFrom, JobId)
        VALUES ('John', 'Doe', 'john.doe@example.com', 4, GETDATE(), 0, 1, 'System', @JobId);
        SET @CandidateId = SCOPE_IDENTITY();

        -- Assign to stage (e.g. stage 1)
        INSERT INTO Tracket_Master_CandidateStage (CandidateId, StageId, IsCurrent, CreatedDate, CreatedBy)
        VALUES (@CandidateId, 1, 1, GETDATE(), 'Admin');

        -- Add a note
        INSERT INTO Tracket_Master_CandidateStageNotes (CandidateId, NoteText, CreatedDate, IsDeleted, CreatedBy)
        VALUES (@CandidateId, 'This is a test note for timeline', GETDATE(), 0, 'Admin');

        -- 3. Insert hiring team member
        IF NOT EXISTS (SELECT 1 FROM Tracket_Job_HiringTeam WHERE JobId = @JobId AND EmployeeId = @EmployeeId)
        BEGIN
            INSERT INTO Tracket_Job_HiringTeam (JobId, EmployeeId, IsDeleted, CreatedDate)
            VALUES (@JobId, @EmployeeId, 0, GETDATE());
        END

        SELECT 200 AS ResultStatus, 'Job data seeded successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
