-- Create Table for Candidate Experience
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_CandidateExperience')
BEGIN
    CREATE TABLE Tracket_Master_CandidateExperience (
        ExperienceId INT IDENTITY(1,1) PRIMARY KEY,
        CandidateId INT NOT NULL,
        Role NVARCHAR(100) NOT NULL,
        Company NVARCHAR(100) NOT NULL,
        FromDate NVARCHAR(50) NOT NULL,
        ToDate NVARCHAR(50),
        IsCurrent BIT DEFAULT 0,
        Description NVARCHAR(1000),
        IsActive BIT DEFAULT 1,
        IsDeleted BIT DEFAULT 0,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE(),
        UpdatedBy NVARCHAR(100),
        UpdatedDate DATETIME
    );
END
