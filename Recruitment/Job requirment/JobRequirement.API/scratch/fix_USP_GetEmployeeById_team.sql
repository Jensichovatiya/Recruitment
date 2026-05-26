
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetEmployeeById]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetEmployeeById]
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
        ISNULL(CAST(e.Guid AS NVARCHAR(100)), '') AS Guid, 
        e.EmployeeId, 
        ISNULL(e.EmployeeCode, '') AS EmployeeCode, 
        ISNULL(e.FirstName, '') AS FirstName, 
        ISNULL(e.LastName, '') AS LastName, 
        ISNULL(e.Email, '') AS Email, 
        ISNULL(e.Phone, '') AS Phone, 
        ISNULL(e.Gender, '') AS Gender, 
        e.DateOfBirth,
        ISNULL(e.Address, '') AS Address, 
        ISNULL(e.AddressLine1, '') AS AddressLine1, 
        ISNULL(e.City, '') AS City, 
        ISNULL(e.State, '') AS State, 
        ISNULL(e.ZipCode, '') AS ZipCode, 
        ISNULL(e.Country, '') AS Country,
        ISNULL(e.DepartmentId, 0) AS DepartmentId, 
        ISNULL(d.DepartmentName, ISNULL(e.Department, '')) AS DepartmentName, 
        ISNULL(e.DesignationId, 0) AS DesignationId, 
        ISNULL(des.Title, ISNULL(e.Designation, '')) AS DesignationName,
        ISNULL(e.EmployeeType, '') AS EmployeeType, 
        e.JoiningDate, 
        ISNULL(e.ManagerId, 0) AS ManagerId, 
        ISNULL((SELECT TOP 1 FirstName + ' ' + LastName FROM Tracket_Master_Employees WHERE EmployeeId = e.ManagerId), '') AS ManagerName,
        ISNULL(e.ProfilePictureUrl, '') AS ProfilePictureUrl, 
        ISNULL(e.LocationId, 0) AS LocationId, 
        ISNULL(l.LocationName, '') AS LocationName, 
        ISNULL(e.TeamId, 0) AS TeamId, 
        ISNULL(t.DepartmentName, '') AS TeamName, -- Correctly join with Department for Team
        e.RelievingDate, 
        ISNULL(e.IsActive, 1) AS IsActive,
        ISNULL(e.EmergencyContactName, '') AS EmergencyContactName, 
        ISNULL(e.EmergencyContactRelation, '') AS EmergencyContactRelation, 
        ISNULL(e.EmergencyContactPhone, '') AS EmergencyContactPhone,
        ISNULL(e.BankName, '') AS BankName, 
        ISNULL(e.AccountNumber, '') AS AccountNumber, 
        ISNULL(e.IFSCCode, '') AS IFSCCode, 
        ISNULL(e.PANNumber, '') AS PANNumber, 
        ISNULL(e.PFNumber, '') AS PFNumber,
        ISNULL(e.CreatedBy, '') AS CreatedBy,
        ISNULL(e.UpdatedBy, '') AS UpdatedBy,
        ISNULL(e.CreatedFrom, '') AS CreatedFrom,
        ISNULL(e.UpdatedFrom, '') AS UpdatedFrom,
        ISNULL(e.SourceFrom, '') AS SourceFrom
    FROM Tracket_Master_Employees e
    LEFT JOIN Tracket_Master_Department d ON e.DepartmentId = d.DepartmentId
    LEFT JOIN Tracket_Master_Department t ON e.TeamId = t.DepartmentId
    LEFT JOIN Tracket_Master_Designation des ON e.DesignationId = des.DesignationId
    LEFT JOIN Tracket_Master_Location l ON e.LocationId = l.LocationId
    WHERE (CAST(e.EmployeeId AS NVARCHAR(100)) = @Id OR CAST(e.Guid AS NVARCHAR(100)) = @Id);

    -- Table 2: Personal Details
    SELECT 
        ISNULL(Gender, '') AS Gender, 
        '' AS MaritalStatus, -- Column missing
        ISNULL(Address, '') AS Address, 
        ISNULL(EmergencyContactName, '') AS EmergencyContactName, 
        ISNULL(EmergencyContactPhone, '') AS EmergencyContactNumber, 
        ISNULL(EmergencyContactRelation, '') AS EmergencyContactRelation
    FROM Tracket_Master_Employees
    WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- Table 3: Professional Details
    SELECT 
        EmployeeId, 
        ISNULL(EmployeeCode, '') AS EmployeeCode, 
        ISNULL(EmployeeType, 'Full-Time') AS EmploymentType, 
        ISNULL(ManagerId, 0) AS ReportingToId,
        ISNULL((SELECT TOP 1 FirstName + ' ' + LastName FROM Tracket_Master_Employees WHERE EmployeeId = e.ManagerId), '') AS ReportingTo,
        CASE WHEN ISNULL(IsActive, 1) = 1 THEN 'Active' ELSE 'Inactive' END AS [Status]
    FROM Tracket_Master_Employees e
    WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- Table 4: Payroll
    SELECT 
        0.00 AS BasicSalary, -- Column missing
        0.00 AS HRA, -- Column missing
        'Monthly' AS PayFrequency, -- Column missing
        0.00 AS Bonus, -- Column missing
        ISNULL(BankName, '') AS BankName, 
        ISNULL(AccountNumber, '') AS AccountNumber, 
        ISNULL(IFSCCode, '') AS IFSC, 
        ISNULL(PANNumber, '') AS PAN
    FROM Tracket_Master_Employees
    WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- Table 5: Statutory Info
    SELECT 
        ISNULL(PFNumber, '') AS PF, 
        '' AS UAN, -- Column missing
        '' AS ESI, -- Column missing
        '' AS TaxId -- Column missing
    FROM Tracket_Master_Employees
    WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- Table 6: Work Experience
    SELECT * FROM Tracket_Master_EmployeeWorkExperience_Details 
    WHERE EmployeeId = (SELECT TOP 1 EmployeeId FROM Tracket_Master_Employees WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id));

    -- Table 7: Education
    SELECT * FROM Tracket_Master_EmployeeEducation_Details 
    WHERE EmployeeId = (SELECT TOP 1 EmployeeId FROM Tracket_Master_Employees WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id));

    -- Table 8: Documents
    SELECT * FROM Tracket_Master_EmployeeDocuments_Details 
    WHERE EmployeeId = (SELECT TOP 1 EmployeeId FROM Tracket_Master_Employees WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id));

    -- Table 9: Skills
    SELECT * FROM Tracket_Master_EmployeeSkills_Details 
    WHERE EmployeeId = (SELECT TOP 1 EmployeeId FROM Tracket_Master_Employees WHERE (CAST(EmployeeId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id));

END
GO
