
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetCareerSiteJobs]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetCareerSiteJobs]
GO

CREATE PROCEDURE [dbo].[USP_GetCareerSiteJobs]
    @Department NVARCHAR(100) = NULL,
    @Location NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    SELECT 
        j.JobId AS id,
        ISNULL(j.JobTitle, '') AS title,
        ISNULL(d.DepartmentName, '') AS dept,
        ISNULL(l.LocationName, '') AS location,
        ISNULL(j.EmploymentType, '') AS type,
        CASE 
            WHEN ISNULL(j.MinSalary, 0) = 0 AND ISNULL(j.MaxSalary, 0) = 0 THEN 'Not Disclosed'
            WHEN ISNULL(j.MinSalary, 0) = 0 THEN CONCAT('Up to ₹', FORMAT(j.MaxSalary, 'N0'))
            WHEN ISNULL(j.MaxSalary, 0) = 0 THEN CONCAT('₹', FORMAT(j.MinSalary, 'N0'), '+')
            ELSE CONCAT('₹', FORMAT(j.MinSalary, 'N0'), ' - ₹', FORMAT(j.MaxSalary, 'N0'))
        END AS salary,
        0 AS applicants
    FROM Tracket_Master_Job j
    LEFT JOIN Tracket_Master_Department d ON j.DepartmentId = d.DepartmentId
    LEFT JOIN Tracket_Master_Location l ON j.LocationId = l.LocationId
    WHERE ISNULL(j.IsDeleted, 0) = 0
    AND ISNULL(j.PublishToCareerPage, 0) = 1
    AND (@Department IS NULL OR d.DepartmentName = @Department)
    AND (@Location IS NULL OR l.LocationName = @Location)
    ORDER BY j.CreatedDate DESC;

END
GO

UPDATE Tracket_Master_Job 
SET PublishToCareerPage = 1 
WHERE ISNULL(IsDeleted, 0) = 0 AND ISNULL(PublishToCareerPage, 0) = 0;

SELECT JobId, JobTitle, PublishToCareerPage FROM Tracket_Master_Job WHERE ISNULL(IsDeleted, 0) = 0;
