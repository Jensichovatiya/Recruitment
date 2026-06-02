
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetEmployeeById]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetEmployeeById]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[USP_GetEmployeeById]
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status Info
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Basic Info (EmployeeResponse)
    SELECT 
        e.Guid, 
        e.EmployeeId, 
        e.EmployeeCode, 
        e.FirstName, 
        e.LastName, 
        e.Email, 
        e.Phone, 
        e.Gender, 
        e.DateOfBirth,
        e.Address, 
        e.AddressLine1, 
        e.City, 
        e.State, 
        e.ZipCode, 
        e.Country,
        e.DepartmentId, 
        d.DepartmentName, 
        e.DesignationId, 
        des.Title AS DesignationName,
        e.EmployeeType, 
        e.JoiningDate, 
        e.ManagerId, 
        (SELECT TOP 1 FirstName + ' ' + LastName FROM Tracket_Master_Employees WHERE EmployeeId = e.ManagerId) AS ManagerName,
        e.ProfilePictureUrl, 
        e.LocationId, 
        l.LocationName, 
        e.TeamId, 
        '' AS TeamName, -- No team table found
        e.RelievingDate, 
        e.IsActive,
        e.EmergencyContactName, 
        e.EmergencyContactRelation, 
        e.EmergencyContactPhone,
        e.BankName, 
        e.AccountNumber, 
        e.IFSCCode, 
        e.PANNumber, 
        e.PFNumber,
        e.WorkExperience,
        e.Education,
        e.Documents
    FROM Tracket_Master_Employees e
    LEFT JOIN Tracket_Master_Department d ON e.DepartmentId = d.DepartmentId
    LEFT JOIN Tracket_Master_Designation des ON e.DesignationId = des.DesignationId
    LEFT JOIN Tracket_Master_Location l ON e.LocationId = l.LocationId
    WHERE (CAST(e.EmployeeId AS NVARCHAR(100)) = @Id OR CAST(e.Guid AS NVARCHAR(100)) = @Id);

    -- Table 2: Personal Details
    SELECT 
        Gender, 
        '' AS MaritalStatus, 
        Address, 
        Education,
        '' AS Languages,
        EmergencyContactName, 
        EmergencyContactPhone AS EmergencyContactNumber, 
        EmergencyContactRelation
    FROM Tracket_Master_Employees
    WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- Table 3: Professional Details
    SELECT 
        EmployeeId, 
        EmployeeCode, 
        EmployeeType AS EmploymentType, 
        ManagerId AS ReportingToId,
        (SELECT TOP 1 ISNULL(FirstName,'') + ' ' + ISNULL(LastName,'') FROM Tracket_Master_Employees WHERE EmployeeId = e.ManagerId) AS ReportingTo,
        CASE WHEN IsActive = 1 THEN 'Active' ELSE 'Inactive' END AS [Status]
    FROM Tracket_Master_Employees e
    WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- Table 4: Payroll
    SELECT 
        0.00 AS BasicSalary, 
        0.00 AS HRA, 
        'Monthly' AS PayFrequency, 
        0.00 AS Bonus,
        BankName, 
        AccountNumber, 
        IFSCCode AS IFSC, 
        PANNumber AS PAN
    FROM Tracket_Master_Employees
    WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- Table 5: Statutory Info
    SELECT 
        PFNumber AS PF, 
        '' AS UAN, 
        '' AS ESI, 
        '' AS TaxId
    FROM Tracket_Master_Employees
    WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);
END
GO
