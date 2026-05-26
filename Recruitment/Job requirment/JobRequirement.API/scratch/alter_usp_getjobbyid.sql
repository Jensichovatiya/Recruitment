USE [Job Recruitment]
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
            j.JobDescription,
            j.JobPipelineId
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
