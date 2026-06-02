-- Create Table for Candidate Profile
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_Candidate')
BEGIN
    CREATE TABLE Tracket_Master_Candidate (
        CandidateId INT IDENTITY(1,1) PRIMARY KEY,
        FirstName NVARCHAR(100) NOT NULL,
        LastName NVARCHAR(100) NOT NULL,
        Email NVARCHAR(255) NOT NULL,
        Phone NVARCHAR(20),
        Location NVARCHAR(255),
        Dob DATE,
        Headline NVARCHAR(255),
        About NVARCHAR(1000),
        Website NVARCHAR(255),
        Linkedin NVARCHAR(255),
        Github NVARCHAR(255),
        Portfolio NVARCHAR(255),
        Experience NVARCHAR(MAX), -- JSON
        Education NVARCHAR(MAX), -- JSON
        Projects NVARCHAR(MAX), -- JSON
        Skills NVARCHAR(MAX), -- JSON
        Languages NVARCHAR(MAX), -- JSON
        IsActive BIT DEFAULT 1,
        IsDeleted BIT DEFAULT 0,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE(),
        UpdatedBy NVARCHAR(100),
        UpdatedDate DATETIME,
        SourceFrom NVARCHAR(100)
    );
END
