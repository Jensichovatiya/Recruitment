-- Create Table for Candidate Education
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_CandidateEducation')
BEGIN
    CREATE TABLE Tracket_Master_CandidateEducation (
        EducationId INT IDENTITY(1,1) PRIMARY KEY,
        CandidateId INT NOT NULL,
        Degree NVARCHAR(100) NOT NULL,
        School NVARCHAR(100) NOT NULL,
        Field NVARCHAR(100),
        FromDate NVARCHAR(50) NOT NULL,
        ToDate NVARCHAR(50),
        IsCurrent BIT DEFAULT 0,
        Grade NVARCHAR(50),
        Description NVARCHAR(1000),
        IsActive BIT DEFAULT 1,
        IsDeleted BIT DEFAULT 0,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE(),
        UpdatedBy NVARCHAR(100),
        UpdatedDate DATETIME
    );
END

-- Create Table for Candidate Projects
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_CandidateProjects')
BEGIN
    CREATE TABLE Tracket_Master_CandidateProjects (
        ProjectId INT IDENTITY(1,1) PRIMARY KEY,
        CandidateId INT NOT NULL,
        Title NVARCHAR(255) NOT NULL,
        Tech NVARCHAR(255),
        Link NVARCHAR(255),
        CompletedOn NVARCHAR(50),
        Description NVARCHAR(1000),
        IsActive BIT DEFAULT 1,
        IsDeleted BIT DEFAULT 0,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE(),
        UpdatedBy NVARCHAR(100),
        UpdatedDate DATETIME
    );
END
