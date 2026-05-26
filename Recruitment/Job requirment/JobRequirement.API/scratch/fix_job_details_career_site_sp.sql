CREATE OR ALTER PROCEDURE [dbo].[usp_GetJobDetailsForCareerSite]
    @JobId NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    SELECT 
        CAST(j.Guid AS NVARCHAR(100)) AS Guid,
        j.JobId,
        ISNULL(j.JobTitle, '') AS JobTitle,
        ISNULL(j.JobDescription, '') AS JobDescription,
        ISNULL(j.JobDescription, '') AS Responsibilities, -- Fallback to Description
        ISNULL(j.RequiredSkills, '') AS Requirements,     -- Fallback to RequiredSkills
        '' AS Benefits,                                   -- No benefits column found
        ISNULL(j.Experience, 'Not Specified') AS Experience,
        ISNULL(j.Openings, 1) AS Openings,
        j.ClosingDate,
        ISNULL(d.DepartmentName, ISNULL(j.Department, '')) AS Department,
        ISNULL(l.LocationName, ISNULL(j.Location, '')) AS Location,
        ISNULL(j.EmploymentType, 'Full Time') AS EmploymentType
    FROM Tracket_Master_Job j
    LEFT JOIN Tracket_Master_Department d ON j.DepartmentId = d.DepartmentId
    LEFT JOIN Tracket_Master_Location l ON j.LocationId = l.LocationId
    WHERE (CAST(j.JobId AS NVARCHAR(100)) = @JobId OR CAST(j.Guid AS NVARCHAR(100)) = @JobId);

    SELECT 
        value AS SkillName
    FROM Tracket_Master_Job j
    CROSS APPLY STRING_SPLIT(ISNULL(j.RequiredSkills, ''), ',')
    WHERE (CAST(j.JobId AS NVARCHAR(100)) = @JobId OR CAST(j.Guid AS NVARCHAR(100)) = @JobId)
    AND RTRIM(LTRIM(value)) <> '';
END
GO
