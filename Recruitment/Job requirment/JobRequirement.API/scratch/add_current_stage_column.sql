
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_Candidate') AND name = 'CurrentStage')
BEGIN
    ALTER TABLE Tracket_Master_Candidate ADD CurrentStage NVARCHAR(100) DEFAULT 'Applied';
END
GO

UPDATE Tracket_Master_Candidate SET CurrentStage = 'Applied' WHERE CurrentStage IS NULL;
UPDATE Tracket_Master_Candidate SET CurrentStage = 'Hired' WHERE CandidateId = 22;
GO
