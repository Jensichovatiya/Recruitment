$path = "d:\Maitri\tutor\tutor\Recruitment\Job requirment\SQL\script.sql"
$content = Get-Content -Raw -Encoding Unicode -Path $path

# 1. Update USP_GetEmployeeById
$oldSpGet = @"
CREATE   PROCEDURE [dbo].[USP_GetEmployeeById]
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @EmployeeId BIGINT;
    DECLARE @Guid UNIQUEIDENTIFIER = TRY_CAST(@Id AS UNIQUEIDENTIFIER);

    IF @Guid IS NOT NULL
        SELECT @EmployeeId = EmployeeId FROM Tracket_Master_Employees WHERE Guid = @Guid;
    ELSE
        SET @EmployeeId = TRY_CAST(@Id AS BIGINT);

    IF @EmployeeId IS NULL OR @EmployeeId = 0
    BEGIN
        SELECT 404 AS StatusCode, 'Employee not found' AS Message FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
        RETURN;
    END

    SELECT CAST(Guid AS NVARCHAR(36)) as id,
           EmployeeId, EmployeeCode, FirstName, LastName, Email, Phone, Gender, DateOfBirth,
           Address, AddressLine1, City, [State], ZipCode, Country,
           DepartmentId,
           (SELECT TOP 1 DepartmentName FROM Tracket_Master_Department WHERE DepartmentId = e.DepartmentId) as DepartmentName,
           DesignationId,
           (SELECT TOP 1 Title FROM Tracket_Master_Designation WHERE DesignationId = e.DesignationId) as DesignationName,
           EmployeeType, JoiningDate,
           ManagerId,
           (SELECT TOP 1 (FirstName + ' ' + LastName) FROM Tracket_Master_Employees WHERE EmployeeId = e.ManagerId) as ManagerName,
           LocationId,
           (SELECT TOP 1 LocationName FROM Tracket_Master_Location WHERE LocationId = e.LocationId) as LocationName,
           TeamId,
           NULL as TeamName,
           RelievingDate, IsActive,
           EmergencyContactName, EmergencyContactRelation, EmergencyContactPhone,
           BankName, AccountHolderName, AccountNumber, IFSCCode, PFNumber, PANNumber,
           CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, SourceFrom
    FROM Tracket_Master_Employees e
    WHERE EmployeeId = @EmployeeId AND IsDeleted = 0;
END
"@

$newSpGet = @"
CREATE   PROCEDURE [dbo].[USP_GetEmployeeById]
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @EmployeeId BIGINT;
    DECLARE @Guid UNIQUEIDENTIFIER = TRY_CAST(@Id AS UNIQUEIDENTIFIER);

    IF @Guid IS NOT NULL
        SELECT @EmployeeId = EmployeeId FROM Tracket_Master_Employees WHERE Guid = @Guid;
    ELSE
        SET @EmployeeId = TRY_CAST(@Id AS BIGINT);

    IF @EmployeeId IS NULL OR @EmployeeId = 0
    BEGIN
        SELECT 404 AS StatusCode, 'Employee not found' AS Message FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
        RETURN;
    END

    SELECT CAST(Guid AS NVARCHAR(36)) as id,
           EmployeeId, EmployeeCode, FirstName, LastName, Email, Phone, Gender, DateOfBirth,
           Address, AddressLine1, City, [State], ZipCode, Country,
           DepartmentId,
           (SELECT TOP 1 DepartmentName FROM Tracket_Master_Department WHERE DepartmentId = e.DepartmentId) as DepartmentName,
           DesignationId,
           (SELECT TOP 1 Title FROM Tracket_Master_Designation WHERE DesignationId = e.DesignationId) as DesignationName,
           EmployeeType, JoiningDate,
           ManagerId,
           (SELECT TOP 1 (FirstName + ' ' + LastName) FROM Tracket_Master_Employees WHERE EmployeeId = e.ManagerId) as managerName,
           LocationId,
           (SELECT TOP 1 LocationName FROM Tracket_Master_Location WHERE LocationId = e.LocationId) as LocationName,
           TeamId,
           NULL as TeamName,
           RelievingDate, IsActive,
           EmergencyContactName, EmergencyContactRelation, EmergencyContactPhone,
           BankName, AccountHolderName, AccountNumber, IFSCCode, PFNumber, PANNumber,
           CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, SourceFrom,
           ProfilePictureUrl
    FROM Tracket_Master_Employees e
    WHERE EmployeeId = @EmployeeId AND IsDeleted = 0;
END
"@

if ($content.Contains($oldSpGet)) {
    $content = $content.Replace($oldSpGet, $newSpGet)
    Write-Output "USP_GetEmployeeById successfully replaced in script.sql"
} else {
    # Try with minor line ending differences
    $oldSpGetNormalized = $oldSpGet.Replace("`r`n", "`n")
    $contentNormalized = $content.Replace("`r`n", "`n")
    if ($contentNormalized.Contains($oldSpGetNormalized)) {
        $contentNormalized = $contentNormalized.Replace($oldSpGetNormalized, $newSpGet.Replace("`r`n", "`n"))
        $content = $contentNormalized.Replace("`n", "`r`n")
        Write-Output "USP_GetEmployeeById successfully replaced using normalized line endings!"
    } else {
        Write-Output "Warning: Could not replace USP_GetEmployeeById automatically by exact match"
    }
}

# 2. Update USP_AddEditEmployee
# We will use regular expression replacement to replace the entire USP_AddEditEmployee block
$newSpAddEditCode = @"
CREATE   PROCEDURE [dbo].[USP_AddEditEmployee]
    @JsonData NVARCHAR(MAX),
    @ForceInsert BIT = 0
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE 
        @EmployeeId     INT = 0,
        @GuidStr        NVARCHAR(36),
        @EmployeeCode   NVARCHAR(50),
        @FirstName      NVARCHAR(100),
        @LastName       NVARCHAR(100),
        @Email          NVARCHAR(255),
        @Phone          NVARCHAR(20),
        @Gender         NVARCHAR(20),
        @DateOfBirth    DATETIME,
        @Address        NVARCHAR(MAX),
        @City           NVARCHAR(100),
        @State          NVARCHAR(100),
        @ZipCode        NVARCHAR(20),
        @Country        NVARCHAR(100),
        @DesignationId  INT,
        @DepartmentId   INT,
        @ManagerId      INT,
        @LocationId     INT,
        @TeamId         INT,
        @JoiningDate    DATETIME,
        @EmployeeType   NVARCHAR(50),
        @UserActionBy   NVARCHAR(100),
        @SourceFrom     NVARCHAR(100),
        @ProfilePictureUrl NVARCHAR(500);

    -- ================== PARSE JSON ==================
    SELECT
        @EmployeeId     = TRY_CONVERT(INT,      JSON_VALUE(@JsonData, '$.employeeId')),
        @GuidStr        = JSON_VALUE(@JsonData, '$.id'),
        @EmployeeCode   = JSON_VALUE(@JsonData, '$.employeeCode'),
        @FirstName      = JSON_VALUE(@JsonData, '$.firstName'),
        @LastName       = JSON_VALUE(@JsonData, '$.lastName'),
        @Email          = JSON_VALUE(@JsonData, '$.email'),
        @Phone          = JSON_VALUE(@JsonData, '$.phone'),
        @Gender         = JSON_VALUE(@JsonData, '$.gender'),
        @DateOfBirth    = TRY_CONVERT(DATETIME, JSON_VALUE(@JsonData, '$.dateOfBirth')),
        @Address        = JSON_VALUE(@JsonData, '$.address'),
        @City           = JSON_VALUE(@JsonData, '$.city'),
        @State          = JSON_VALUE(@JsonData, '$.state'),
        @ZipCode        = JSON_VALUE(@JsonData, '$.zipCode'),
        @Country        = JSON_VALUE(@JsonData, '$.country'),
        @DesignationId  = TRY_CONVERT(INT, JSON_VALUE(@JsonData, '$.designationId')),
        @DepartmentId   = TRY_CONVERT(INT, JSON_VALUE(@JsonData, '$.departmentId')),
        @ManagerId      = TRY_CONVERT(INT, JSON_VALUE(@JsonData, '$.managerId')),
        @LocationId     = TRY_CONVERT(INT, JSON_VALUE(@JsonData, '$.locationId')),
        @TeamId         = TRY_CONVERT(INT, JSON_VALUE(@JsonData, '$.teamId')),
        @JoiningDate    = TRY_CONVERT(DATETIME, JSON_VALUE(@JsonData, '$.joiningDate')),
        @EmployeeType   = JSON_VALUE(@JsonData, '$.employeeType'),
        @UserActionBy   = JSON_VALUE(@JsonData, '$.userActionBy'),
        @SourceFrom     = JSON_VALUE(@JsonData, '$.sourceFrom'),
        @ProfilePictureUrl = JSON_VALUE(@JsonData, '$.profilePictureUrl');

    -- ================== DROPDOWN LOOKUPS ==================
    IF @EmployeeId = 0
    BEGIN
        EXEC usp_GetEmployeeEmploymentLookupsDDL;
        RETURN;
    END

    -- ================== ADD / UPDATE ==================
    IF (@ForceInsert = 0 AND EXISTS (SELECT 1 FROM Tracket_Master_Employees 
                                     WHERE EmployeeId = @EmployeeId 
                                        OR Guid = TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER)))
    BEGIN
        UPDATE Tracket_Master_Employees
        SET 
            FirstName     = CASE WHEN JSON_VALUE(@JsonData, '$.firstName')     IS NOT NULL THEN @FirstName     ELSE FirstName END,
            LastName      = CASE WHEN JSON_VALUE(@JsonData, '$.lastName')      IS NOT NULL THEN @LastName      ELSE LastName END,
            Email         = CASE WHEN JSON_VALUE(@JsonData, '$.email')         IS NOT NULL THEN @Email         ELSE Email END,
            Phone         = CASE WHEN JSON_VALUE(@JsonData, '$.phone')         IS NOT NULL THEN @Phone         ELSE Phone END,
            Gender        = CASE WHEN JSON_VALUE(@JsonData, '$.gender')        IS NOT NULL THEN @Gender        ELSE Gender END,
            DateOfBirth   = CASE WHEN JSON_VALUE(@JsonData, '$.dateOfBirth')   IS NOT NULL THEN @DateOfBirth   ELSE DateOfBirth END,
            Address       = CASE WHEN JSON_VALUE(@JsonData, '$.address')       IS NOT NULL THEN @Address       ELSE Address END,
            City          = CASE WHEN JSON_VALUE(@JsonData, '$.city')          IS NOT NULL THEN @City          ELSE City END,
            State         = CASE WHEN JSON_VALUE(@JsonData, '$.state')         IS NOT NULL THEN @State         ELSE State END,
            ZipCode       = CASE WHEN JSON_VALUE(@JsonData, '$.zipCode')       IS NOT NULL THEN @ZipCode       ELSE ZipCode END,
            Country       = CASE WHEN JSON_VALUE(@JsonData, '$.country')       IS NOT NULL THEN @Country       ELSE Country END,
            DesignationId = CASE WHEN JSON_VALUE(@JsonData, '$.designationId') IS NOT NULL THEN @DesignationId ELSE DesignationId END,
            DepartmentId  = CASE WHEN JSON_VALUE(@JsonData, '$.departmentId')  IS NOT NULL THEN @DepartmentId  ELSE DepartmentId END,
            ManagerId     = CASE WHEN JSON_VALUE(@JsonData, '$.managerId')     IS NOT NULL THEN @ManagerId     ELSE ManagerId END,
            LocationId    = CASE WHEN JSON_VALUE(@JsonData, '$.locationId')    IS NOT NULL THEN @LocationId    ELSE LocationId END,
            TeamId        = CASE WHEN JSON_VALUE(@JsonData, '$.teamId')        IS NOT NULL THEN @TeamId        ELSE TeamId END,
            JoiningDate   = CASE WHEN JSON_VALUE(@JsonData, '$.joiningDate')   IS NOT NULL THEN @JoiningDate   ELSE JoiningDate END,
            EmployeeType  = CASE WHEN JSON_VALUE(@JsonData, '$.employeeType')  IS NOT NULL THEN @EmployeeType  ELSE EmployeeType END,
            ProfilePictureUrl = CASE WHEN JSON_VALUE(@JsonData, '$.profilePictureUrl') IS NOT NULL THEN @ProfilePictureUrl ELSE ProfilePictureUrl END,
            UpdatedBy     = @UserActionBy,
            UpdatedDate   = GETDATE(),
            UpdatedFrom   = @SourceFrom
        WHERE EmployeeId = @EmployeeId OR Guid = TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER);

        SELECT @EmployeeId = EmployeeId FROM Tracket_Master_Employees WHERE Guid = TRY_CAST(@GuidStr AS UNIQUEIDENTIFIER);
    END
    ELSE
    BEGIN
        DECLARE @NewGuid UNIQUEIDENTIFIER = NEWID();

        INSERT INTO Tracket_Master_Employees
        (Guid, EmployeeCode, FirstName, LastName, Email, Phone, Gender, DateOfBirth, Address, City, State, 
         ZipCode, Country, DesignationId, DepartmentId, ManagerId, LocationId, TeamId, JoiningDate, EmployeeType, 
         ProfilePictureUrl, CreatedBy, CreatedDate, CreatedFrom)
        VALUES (@NewGuid, @EmployeeCode, @FirstName, @LastName, @Email, @Phone, @Gender, @DateOfBirth, @Address, @City, 
                @State, @ZipCode, @Country, @DesignationId, @DepartmentId, @ManagerId, @LocationId, @TeamId, 
                @JoiningDate, @EmployeeType, @ProfilePictureUrl, @UserActionBy, GETDATE(), @SourceFrom);

        SET @EmployeeId = SCOPE_IDENTITY();
    END

    -- ================== FINAL RETURN (Dropdown Names ke saath) ==================
    SELECT
        e.EmployeeId,
        CAST(e.Guid AS NVARCHAR(36))           AS guid,
        e.EmployeeCode,
        e.FirstName,
        e.LastName,
        e.Email,
        e.Phone,
        e.Gender,
        e.DateOfBirth,
        e.Address,
        e.City,
        e.State,
        e.ZipCode,
        e.Country,
        e.DepartmentId,
        e.DesignationId,
        e.ManagerId,
        e.LocationId,
        e.TeamId,
        e.JoiningDate,
        e.EmployeeType,
        e.IsActive,
        e.ProfilePictureUrl,

        ISNULL(dept.DepartmentName, '')        AS departmentName,
        ISNULL(des.Title, '')                  AS designationName,
        ISNULL(loc.LocationName, '')           AS locationName,
        ISNULL(gm.Name, '')                    AS teamName,
        ISNULL(mgr.FirstName + ' ' + ISNULL(mgr.LastName, ''), '') AS managerName,

        e.CreatedBy,
        e.CreatedDate,
        e.UpdatedBy,
        e.UpdatedDate,
        e.CreatedFrom,
        e.UpdatedFrom
    FROM Tracket_Master_Employees e
    LEFT JOIN Tracket_Master_Department     dept ON e.DepartmentId = dept.DepartmentId
    LEFT JOIN Tracket_Master_Designation    des  ON e.DesignationId = des.DesignationId
    LEFT JOIN Tracket_Master_Location       loc  ON e.LocationId    = loc.LocationId
    LEFT JOIN Tracket_Master_Employees      mgr  ON e.ManagerId     = mgr.EmployeeId
    LEFT JOIN Tracket_Master_GeneralMaster  gm   ON e.TeamId = gm.Id AND gm.Category = 'Team'
    WHERE e.EmployeeId = @EmployeeId;

END
"@

# We match: CREATE   PROCEDURE [dbo].[USP_AddEditEmployee] ... up to ... WHERE e.EmployeeId = @EmployeeId;\r?\n\r?\nEND
$pattern = "(?s)CREATE\s+PROCEDURE\s+\[dbo\]\.\[USP_AddEditEmployee\].*?WHERE\s+e\.EmployeeId\s+=\s+@EmployeeId;\s*\r?\n\s*END"

if ($content -match $pattern) {
    $content = [System.Text.RegularExpressions.Regex]::Replace($content, $pattern, $newSpAddEditCode)
    Write-Output "USP_AddEditEmployee successfully replaced in script.sql"
} else {
    Write-Output "Warning: Could not replace USP_AddEditEmployee automatically via regex"
}

# Save back in UTF-16LE (Unicode) to preserve original file format
Set-Content -Path $path -Value $content -Encoding Unicode
Write-Output "script.sql saved successfully!"
