
-- 1. Get All Jobs (Dashboard)
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetAllJobs]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetAllJobs]
GO

CREATE PROCEDURE [dbo].[USP_GetAllJobs]
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        SELECT 
            j.Guid AS id,
            j.JobId,
            j.JobTitle,
            l.LocationName AS Location,
            d.DepartmentName AS Department,
            j.EmploymentType AS Type,
            CASE 
                WHEN j.PublishToCareerPage = 1 THEN 'Published'
                WHEN j.IsDeleted = 1 THEN 'Closed'
                ELSE 'Draft'
            END AS Status,
            j.CreatedDate AS PostedDate,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate WHERE JobId = j.JobId AND ISNULL(IsDeleted,0) = 0) AS Applicants,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate c 
             JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
             JOIN Tracket_Master_stage s ON cs.StageId = s.StageId
             WHERE c.JobId = j.JobId AND s.StageName = 'Applied' AND cs.IsCurrent = 1 AND ISNULL(c.IsDeleted,0) = 0) AS NewApplicants,
            (SELECT COUNT(*) FROM Tracket_Master_Candidate c 
             JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
             JOIN Tracket_Master_stage s ON cs.StageId = s.StageId
             WHERE c.JobId = j.JobId AND s.StageName = 'Screening' AND cs.IsCurrent = 1 AND ISNULL(c.IsDeleted,0) = 0) AS Shortlisted
        FROM Tracket_Master_job j
        LEFT JOIN Tracket_Master_Location l ON j.LocationId = l.LocationId
        LEFT JOIN Tracket_Master_Department d ON j.DepartmentId = d.DepartmentId
        WHERE ISNULL(j.IsDeleted,0) = 0
        ORDER BY j.CreatedDate DESC;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 2. Get Job By ID
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetJobById]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetJobById]
GO

CREATE PROCEDURE [dbo].[USP_GetJobById]
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        SELECT 
            j.Guid AS id,
            j.JobId,
            j.JobTitle,
            l.LocationName AS Location,
            d.DepartmentName AS Department,
            j.EmploymentType AS Type,
            CASE WHEN j.PublishToCareerPage = 1 THEN 'Published' ELSE 'Draft' END AS Status,
            j.CreatedDate AS PostedDate,
            j.MinSalary AS Salary, -- Using MinSalary from actual schema
            j.Experience,
            j.Education, -- Using Education from actual schema
            j.ClosingDate,
            j.Openings, -- Using Openings from actual schema
            (SELECT TOP 1 EmployeeCode + ' - ' + FirstName + ' ' + LastName FROM Tracket_Master_Employees WHERE EmployeeId = j.CreatedBy OR CAST(EmployeeId AS NVARCHAR(100)) = j.CreatedBy) AS HiringManager,
            j.JobDescription
        FROM Tracket_Master_job j
        LEFT JOIN Tracket_Master_Location l ON j.LocationId = l.LocationId
        LEFT JOIN Tracket_Master_Department d ON j.DepartmentId = d.DepartmentId
        WHERE (j.Guid = TRY_CAST(@Id AS UNIQUEIDENTIFIER) OR CAST(j.JobId AS NVARCHAR(100)) = @Id)
        AND ISNULL(j.IsDeleted,0) = 0;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 3. Get Job Pipeline Candidates
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetJobPipelineCandidates]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetJobPipelineCandidates]
GO

CREATE PROCEDURE [dbo].[USP_GetJobPipelineCandidates]
    @JobId NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualJobId BIGINT;
        SELECT @ActualJobId = JobId FROM Tracket_Master_job 
        WHERE (Guid = TRY_CAST(@JobId AS UNIQUEIDENTIFIER) OR CAST(JobId AS NVARCHAR(100)) = @JobId);

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        SELECT 
            c.CandidateId,
            c.FirstName,
            c.LastName,
            c.Email,
            s.StageName,
            c.Rating,
            c.CreatedDate,
            CAST(c.Guid AS NVARCHAR(100)) as id
        FROM Tracket_Master_Candidate c
        JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId
        JOIN Tracket_Master_stage s ON cs.StageId = s.StageId
        WHERE c.JobId = @ActualJobId AND cs.IsCurrent = 1 AND ISNULL(c.IsDeleted,0) = 0;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 4. Get Job Timeline
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetJobTimeline]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetJobTimeline]
GO

CREATE PROCEDURE [dbo].[USP_GetJobTimeline]
    @JobId NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualJobId BIGINT;
        SELECT @ActualJobId = JobId FROM Tracket_Master_job 
        WHERE (Guid = TRY_CAST(@JobId AS UNIQUEIDENTIFIER) OR CAST(JobId AS NVARCHAR(100)) = @JobId);

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        SELECT * FROM (
            SELECT 
                'Apply' AS IconType,
                'text-blue-500' AS Color,
                CONCAT(c.FirstName, ' ', c.LastName, ' applied') AS Title,
                'Via Career Site' AS Description,
                c.CreatedDate,
                'System' AS UserName
            FROM Tracket_Master_Candidate c
            WHERE c.JobId = @ActualJobId AND ISNULL(c.IsDeleted,0) = 0
            
            UNION ALL

            SELECT 
                'Move' AS IconType,
                'text-amber-500' AS Color,
                CONCAT(c.FirstName, ' ', c.LastName, ' moved to ', s.StageName) AS Title,
                'Stage transition' AS Description,
                h.CreatedDate,
                h.ProcessedBy AS UserName
            FROM Tracket_Candidate_Pipeline_History h
            JOIN Tracket_Master_Candidate c ON h.CandidateId = c.CandidateId
            JOIN Tracket_Master_stage s ON h.StageId = s.StageId
            WHERE c.JobId = @ActualJobId AND ISNULL(c.IsDeleted,0) = 0
        ) t
        ORDER BY CreatedDate DESC;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 5. Get Hiring Team
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetJobHiringTeam]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetJobHiringTeam]
GO

CREATE PROCEDURE [dbo].[USP_GetJobHiringTeam]
    @JobId NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualJobId BIGINT;
        SELECT @ActualJobId = JobId FROM Tracket_Master_job 
        WHERE (Guid = TRY_CAST(@JobId AS UNIQUEIDENTIFIER) OR CAST(JobId AS NVARCHAR(100)) = @JobId);

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        -- Mapping from Tracket_Job_HiringTeam which links Jobs to Employees
        SELECT 
            e.FirstName + ' ' + e.LastName as EmployeeName,
            d.DepartmentName AS Designation, 
            e.Email,
            e.Phone as MobileNo,
            'Hiring Team' AS Role
        FROM Tracket_Master_Employees e
        JOIN Tracket_Job_HiringTeam ht ON e.EmployeeId = ht.EmployeeId
        LEFT JOIN Tracket_Master_Department d ON e.DepartmentId = d.DepartmentId
        WHERE ht.JobId = @ActualJobId AND ISNULL(e.IsDeleted,0) = 0;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
