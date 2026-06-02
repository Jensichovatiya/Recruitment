-- Seed data for Tracket_Master_job
-- Run this script to insert sample jobs into the database

BEGIN TRY
    -- 1. Get a valid Employee ID for ManagerId
    DECLARE @EmployeeId BIGINT;
    SELECT TOP 1 @EmployeeId = EmployeeId FROM Tracket_Master_Employees WHERE ISNULL(IsDeleted, 0) = 0;
    IF @EmployeeId IS NULL SET @EmployeeId = 1;

    -- 2. Get valid IDs for Location, Department
    DECLARE @LocationId BIGINT;
    SELECT TOP 1 @LocationId = LocationId FROM Tracket_Master_Location;
    IF @LocationId IS NULL SET @LocationId = 1;

    DECLARE @DepartmentId BIGINT;
    SELECT TOP 1 @DepartmentId = DepartmentId FROM Tracket_Master_Department;
    IF @DepartmentId IS NULL SET @DepartmentId = 1;

    -- 3. Insert Jobs
    
    -- Job 1: Published Active Job
    IF NOT EXISTS (SELECT 1 FROM Tracket_Master_job WHERE JobTitle = 'Senior .NET Developer')
    BEGIN
        INSERT INTO Tracket_Master_job (
            JobTitle, LocationId, DepartmentId, EmploymentType, 
            PublishToCareerPage, IsDeleted, PostDate, 
            SalaryRange, Experience, Education, 
            ClosingDate, Openings, ManagerId, 
            JobDescription, Guid
        )
        VALUES (
            'Senior .NET Developer', @LocationId, @DepartmentId, '1', 
            1, 0, GETDATE(), 
            '70L - 75L', '5-8 Years', 'B.E. / B.Tech / MCA', 
            DATEADD(month, 1, GETDATE()), 5, @EmployeeId, 
            'Looking for a strong candidate with experience in .NET Core and SQL Server.', NEWID()
        );
    END

    -- Job 2: Published Active Job
    IF NOT EXISTS (SELECT 1 FROM Tracket_Master_job WHERE JobTitle = 'UI/UX Designer')
    BEGIN
        INSERT INTO Tracket_Master_job (
            JobTitle, LocationId, DepartmentId, EmploymentType, 
            PublishToCareerPage, IsDeleted, PostDate, 
            SalaryRange, Experience, Education, 
            ClosingDate, Openings, ManagerId, 
            JobDescription, Guid
        )
        VALUES (
            'UI/UX Designer', @LocationId, @DepartmentId, '1', 
            1, 0, GETDATE(), 
            '40L - 50L', '3-5 Years', 'Any Graduate', 
            DATEADD(month, 1, GETDATE()), 2, @EmployeeId, 
            'Looking for a creative UI/UX designer with Figma experience.', NEWID()
        );
    END

    -- Job 3: Draft Job (Inactive/Not Published)
    IF NOT EXISTS (SELECT 1 FROM Tracket_Master_job WHERE JobTitle = 'Product Manager')
    BEGIN
        INSERT INTO Tracket_Master_job (
            JobTitle, LocationId, DepartmentId, EmploymentType, 
            PublishToCareerPage, IsDeleted, PostDate, 
            SalaryRange, Experience, Education, 
            ClosingDate, Openings, ManagerId, 
            JobDescription, Guid
        )
        VALUES (
            'Product Manager', @LocationId, @DepartmentId, '1', 
            0, 0, GETDATE(), 
            '80L - 90L', '5-7 Years', 'MBA / B.Tech', 
            DATEADD(month, 1, GETDATE()), 1, @EmployeeId, 
            'Looking for a Product Manager to lead our core products.', NEWID()
        );
    END

    -- Job 4: Closed Job (Inactive)
    IF NOT EXISTS (SELECT 1 FROM Tracket_Master_job WHERE JobTitle = 'Python Developer (Closed)')
    BEGIN
        INSERT INTO Tracket_Master_job (
            JobTitle, LocationId, DepartmentId, EmploymentType, 
            PublishToCareerPage, IsDeleted, PostDate, 
            SalaryRange, Experience, Education, 
            ClosingDate, Openings, ManagerId, 
            JobDescription, Guid
        )
        VALUES (
            'Python Developer (Closed)', @LocationId, @DepartmentId, '1', 
            1, 1, GETDATE(), 
            '60L - 70L', '3-5 Years', 'B.E. / B.Tech', 
            DATEADD(month, -1, GETDATE()), 1, @EmployeeId, 
            'This was a job for Python Developer that is now closed.', NEWID()
        );
    END

    SELECT 200 AS ResultStatus, 'Sample jobs seeded successfully' AS ResultMessage;
END TRY
BEGIN CATCH
    SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
END CATCH
GO
