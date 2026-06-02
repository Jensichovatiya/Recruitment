CREATE OR ALTER PROCEDURE [dbo].[USP_GetEmployeeDirectory]
    @Search NVARCHAR(100) = NULL,
    @Team NVARCHAR(100) = NULL,
    @PageNumber INT = 1,
    @PageSize INT = 8,
    @Id NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- Calculate total records for pagination
    DECLARE @TotalRecords INT;
    SELECT @TotalRecords = COUNT(*) 
    FROM Tracket_Master_Employees e
    LEFT JOIN Tracket_Master_Department t ON e.TeamId = t.DepartmentId
    WHERE (e.IsDeleted = 0 OR e.IsDeleted IS NULL)
      AND (@Search IS NULL OR e.FirstName LIKE '%' + @Search + '%' OR e.LastName LIKE '%' + @Search + '%' OR e.Email LIKE '%' + @Search + '%')
      AND (@Team IS NULL OR t.DepartmentName = @Team OR CAST(e.TeamId AS NVARCHAR(100)) = @Team)
      AND (@Id IS NULL OR CAST(e.Guid AS NVARCHAR(100)) = @Id OR CAST(e.EmployeeId AS NVARCHAR(100)) = @Id);

    -- Main query with pagination
    SELECT 
        -- CRITICAL FIX: Ensure we return Guid as string ID for frontend links!
        ISNULL(CAST(e.Guid AS NVARCHAR(100)), CAST(e.EmployeeId AS NVARCHAR(100))) AS Id, 
        e.FirstName + ' ' + e.LastName AS Name,
        ISNULL(des.Title, ISNULL(e.Designation, '')) AS Position,
        ISNULL(e.Email, '') AS Email,
        ISNULL(e.Phone, '') AS Phone,
        ISNULL(t.DepartmentName, '') AS Team,
        ISNULL(CONVERT(NVARCHAR(20), e.JoiningDate, 106), '') AS JoinDate, -- Formats as 'dd Mon yyyy'
        CASE WHEN ISNULL(e.IsActive, 1) = 1 THEN 'Active' ELSE 'Inactive' END AS Status,
        @TotalRecords AS TotalRecords
    FROM Tracket_Master_Employees e
    LEFT JOIN Tracket_Master_Designation des ON e.DesignationId = des.DesignationId
    LEFT JOIN Tracket_Master_Department t ON e.TeamId = t.DepartmentId
    WHERE (e.IsDeleted = 0 OR e.IsDeleted IS NULL)
      AND (@Search IS NULL OR e.FirstName LIKE '%' + @Search + '%' OR e.LastName LIKE '%' + @Search + '%' OR e.Email LIKE '%' + @Search + '%')
      AND (@Team IS NULL OR t.DepartmentName = @Team OR CAST(e.TeamId AS NVARCHAR(100)) = @Team)
      AND (@Id IS NULL OR CAST(e.Guid AS NVARCHAR(100)) = @Id OR CAST(e.EmployeeId AS NVARCHAR(100)) = @Id)
    ORDER BY e.EmployeeId DESC
    OFFSET (@PageNumber - 1) * @PageSize ROWS
    FETCH NEXT @PageSize ROWS ONLY;

    -- Return status table expected by API
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage, @TotalRecords AS TotalRecords;
END
GO
