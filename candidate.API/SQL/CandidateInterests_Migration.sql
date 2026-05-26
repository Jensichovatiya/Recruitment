-- Create Table for Candidate Interests
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_CandidateInterests')
BEGIN
    CREATE TABLE Tracket_Master_CandidateInterests (
        InterestId INT IDENTITY(1,1) PRIMARY KEY,
        CandidateId INT NOT NULL,
        OpenToWork BIT DEFAULT 1,
        NoticePeriod NVARCHAR(50),
        AvailableFrom NVARCHAR(50),
        YearsOfExperience INT,
        SalaryMin INT,
        SalaryMax INT,
        EmailAlerts BIT DEFAULT 1,
        WhatsappAlerts BIT DEFAULT 0,
        IsActive BIT DEFAULT 1,
        IsDeleted BIT DEFAULT 0,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE(),
        UpdatedBy NVARCHAR(100),
        UpdatedDate DATETIME
    );
END

-- Create Table for Candidate Preferred Roles
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_CandidatePreferredRoles')
BEGIN
    CREATE TABLE Tracket_Master_CandidatePreferredRoles (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        CandidateId INT NOT NULL,
        RoleName NVARCHAR(100) NOT NULL,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END

-- Create Table for Candidate Preferred Locations
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_CandidatePreferredLocations')
BEGIN
    CREATE TABLE Tracket_Master_CandidatePreferredLocations (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        CandidateId INT NOT NULL,
        LocationName NVARCHAR(100) NOT NULL,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END

-- Create Table for Candidate Preferred Industries
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_CandidatePreferredIndustries')
BEGIN
    CREATE TABLE Tracket_Master_CandidatePreferredIndustries (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        CandidateId INT NOT NULL,
        IndustryName NVARCHAR(100) NOT NULL,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END

-- Create Table for Candidate Preferred Work Modes
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_CandidatePreferredWorkModes')
BEGIN
    CREATE TABLE Tracket_Master_CandidatePreferredWorkModes (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        CandidateId INT NOT NULL,
        WorkMode NVARCHAR(100) NOT NULL,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END

-- Create Table for Candidate Preferred Company Sizes
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_CandidatePreferredCompanySizes')
BEGIN
    CREATE TABLE Tracket_Master_CandidatePreferredCompanySizes (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        CandidateId INT NOT NULL,
        CompanySize NVARCHAR(100) NOT NULL,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END

-- Create Table for Lookup Data (Dropdowns)
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_Lookup')
BEGIN
    CREATE TABLE Tracket_Master_Lookup (
        LookupId INT IDENTITY(1,1) PRIMARY KEY,
        LookupType NVARCHAR(50) NOT NULL, -- 'Role', 'Industry', 'CompanySize', 'WorkMode', 'NoticePeriod'
        LookupValue NVARCHAR(100) NOT NULL,
        IsActive BIT DEFAULT 1,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE()
    );

    -- Insert Default Data
    INSERT INTO Tracket_Master_Lookup (LookupType, LookupValue, CreatedBy) VALUES
    ('Role', 'Frontend Engineer', 'System'),
    ('Role', 'Backend Engineer', 'System'),
    ('Role', 'Full-Stack', 'System'),
    ('Role', 'UI/UX Designer', 'System'),
    ('Role', 'Product Manager', 'System'),
    ('Role', 'Data Analyst', 'System'),
    ('Role', 'DevOps Engineer', 'System'),
    ('Role', 'Mobile Developer', 'System'),
    
    ('Industry', 'Technology', 'System'),
    ('Industry', 'Fintech', 'System'),
    ('Industry', 'E-commerce', 'System'),
    ('Industry', 'Healthcare', 'System'),
    ('Industry', 'Education', 'System'),
    ('Industry', 'Gaming', 'System'),
    ('Industry', 'Media', 'System'),
    ('Industry', 'Travel', 'System'),
    
    ('CompanySize', 'Startup (<50)', 'System'),
    ('CompanySize', 'Mid (50-500)', 'System'),
    ('CompanySize', 'Large (500-5000)', 'System'),
    ('CompanySize', 'Enterprise (5000+)', 'System'),
    
    ('WorkMode', 'Remote', 'System'),
    ('WorkMode', 'Hybrid', 'System'),
    ('WorkMode', 'On-site', 'System'),
    
    ('NoticePeriod', 'Immediate', 'System'),
    ('NoticePeriod', '15 days', 'System'),
    ('NoticePeriod', '30 days', 'System'),
    ('NoticePeriod', '60 days', 'System'),
    ('NoticePeriod', '90 days', 'System');
END
