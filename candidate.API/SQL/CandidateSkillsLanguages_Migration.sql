-- Create Table for Candidate Skills
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_CandidateSkills')
BEGIN
    CREATE TABLE Tracket_Master_CandidateSkills (
        SkillId INT IDENTITY(1,1) PRIMARY KEY,
        CandidateId INT NOT NULL,
        SkillName NVARCHAR(100) NOT NULL,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END

-- Create Table for Candidate Languages
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Tracket_Master_CandidateLanguages')
BEGIN
    CREATE TABLE Tracket_Master_CandidateLanguages (
        LanguageId INT IDENTITY(1,1) PRIMARY KEY,
        CandidateId INT NOT NULL,
        LanguageName NVARCHAR(100) NOT NULL,
        CreatedBy NVARCHAR(100),
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END
