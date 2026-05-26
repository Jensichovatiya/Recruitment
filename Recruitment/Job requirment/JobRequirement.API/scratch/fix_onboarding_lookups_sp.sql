CREATE OR ALTER PROCEDURE [dbo].[usp_GetOnboardingLookupsDDL]
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        -- Table 0: Status
        SELECT 200 AS ResultStatus, 'Lookups fetched successfully' AS ResultMessage;

        -- Table 1: RepeatTypes
        SELECT 
            Id,
            Name
        FROM Tracket_Master_GeneralMaster
        WHERE Category = 'RepeatType'
          AND IsActive = 1
          AND ISNULL(IsDeleted, 0) = 0
        ORDER BY SortOrder ASC, Name ASC;

        -- Table 2: NewHires (Now fetching from Employees table as requested)
        SELECT 
            EmployeeId AS Id,
            FirstName + ' ' + LastName AS Name
        FROM Tracket_Master_Employees
        WHERE ISNULL(IsDeleted, 0) = 0
          AND IsActive = 1
        ORDER BY FirstName ASC, LastName ASC;

        -- Table 3: Departments
        SELECT 
            DepartmentId AS Id,
            DepartmentName AS Name
        FROM Tracket_Master_Department
        WHERE IsActive = 1
          AND ISNULL(IsDeleted, 0) = 0
        ORDER BY DepartmentName ASC;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
