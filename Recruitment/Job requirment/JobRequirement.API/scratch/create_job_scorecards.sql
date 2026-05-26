CREATE TABLE JobScoreCards (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    JobId INT NOT NULL,
    ScoreCardSchema NVARCHAR(MAX) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);

-- Optional: Add index for performance
CREATE NONCLUSTERED INDEX IX_JobScoreCards_JobId ON JobScoreCards(JobId);
