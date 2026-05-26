
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetAllEmployees]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetAllEmployees]
GO

CREATE PROCEDURE [dbo].[USP_GetAllEmployees]
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Total INT = (SELECT COUNT(*) FROM Tracket_Master_Employees WHERE ISNULL(IsDeleted, 0) = 0);

    IF @Total = 0
    BEGIN
        SELECT 200 AS ResultStatus, 'No records found' AS ResultMessage, 0 AS TotalRecords;
        RETURN;
    END

    -- Table 0: Status & Total
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage, @Total AS TotalRecords;

    -- Table 1: Data
    SELECT 
        e.*, 
        CAST(e.Guid AS NVARCHAR(36)) AS id,
        d.DepartmentName,
        des.Title AS DesignationName,
        l.LocationName,
        (SELECT TOP 1 FirstName + ' ' + LastName FROM Tracket_Master_Employees WHERE EmployeeId = e.ManagerId) AS ManagerName
    FROM Tracket_Master_Employees e
    LEFT JOIN Tracket_Master_Department d ON e.DepartmentId = d.DepartmentId
    LEFT JOIN Tracket_Master_Designation des ON e.DesignationId = des.DesignationId
    LEFT JOIN Tracket_Master_Location l ON e.LocationId = l.LocationId
    WHERE ISNULL(e.IsDeleted, 0) = 0 
    ORDER BY e.CreatedDate DESC;
END
GO
