CREATE OR ALTER PROCEDURE [dbo].[USP_Department_GetAll]
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status Info
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Department Data (Excluding Deleted ones)
    SELECT 
        d.DepartmentId,
        d.DepartmentName,
        d.DepartmentCode,
        d.HeadManagerId,
        d.LocationId,
        d.ParentDepartmentId,
        d.Color,
        d.EmployeeCount,
        d.Description,
        d.IsActive,
        d.IsDeleted,
        d.Guid,
        -- Extra fields for UI if needed
        ISNULL(l.LocationName, '') AS LocationName,
        ISNULL(e.FirstName + ' ' + e.LastName, '') AS HeadName,
        ISNULL(e.FirstName + ' ' + e.LastName, '') AS headName, -- camelCase fallback
        CASE 
            WHEN e.FirstName IS NOT NULL THEN SUBSTRING(e.FirstName, 1, 1) + SUBSTRING(e.LastName, 1, 1)
            ELSE ''
        END AS headInitials
    FROM Tracket_Master_Department d
    LEFT JOIN Tracket_Master_Location l ON d.LocationId = l.LocationId
    LEFT JOIN Tracket_Master_Employees e ON d.HeadManagerId = e.EmployeeId
    WHERE d.IsDeleted = 0 OR d.IsDeleted IS NULL -- Only bring non-deleted records
    ORDER BY d.DepartmentId DESC;
END
GO
