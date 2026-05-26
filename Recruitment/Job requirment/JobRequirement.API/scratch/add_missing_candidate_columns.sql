
-- Add missing columns to Tracket_Master_Candidate
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Candidate') AND name = 'Rating')
BEGIN
    ALTER TABLE Tracket_Master_Candidate ADD Rating INT DEFAULT 0;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Candidate') AND name = 'TotalExperienceYears')
BEGIN
    ALTER TABLE Tracket_Master_Candidate ADD TotalExperienceYears INT DEFAULT 0;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Candidate') AND name = 'AppliedJobId')
BEGIN
    ALTER TABLE Tracket_Master_Candidate ADD AppliedJobId INT DEFAULT 0;
END
GO

-- Update existing candidates with some default values
UPDATE Tracket_Master_Candidate SET Rating = 4, TotalExperienceYears = 5 WHERE CandidateId = 22;
GO
