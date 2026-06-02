-- Drop old table if exists
IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'JobScoreCards')
    DROP TABLE JobScoreCards;

-- Create new table with standard prefix and columns
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_JobScoreCards')
BEGIN
    CREATE TABLE Tracket_Master_JobScoreCards (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        JobId INT NOT NULL,
        ScoreCardSchema NVARCHAR(MAX) NOT NULL,
        
        -- Mandatory columns
        IsActive BIT NOT NULL DEFAULT 1,
        IsDeleted BIT NOT NULL DEFAULT 0,
        CreatedBy NVARCHAR(MAX) NOT NULL DEFAULT 'System',
        CreatedDate DATETIME NOT NULL DEFAULT GETDATE(),
        UpdatedBy NVARCHAR(MAX) NOT NULL DEFAULT 'System',
        UpdatedDate DATETIME NOT NULL DEFAULT GETDATE(),
        SourceFrom NVARCHAR(MAX) NOT NULL DEFAULT 'Web'
    );
END

-- Re-create SPs with new table name
GO
CREATE OR ALTER PROCEDURE USP_SaveJobScoreCard
    @JobId INT,
    @ScoreCardSchema NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        IF EXISTS (SELECT 1 FROM Tracket_Master_JobScoreCards WHERE JobId = @JobId AND IsDeleted = 0)
        BEGIN
            UPDATE Tracket_Master_JobScoreCards
            SET ScoreCardSchema = @ScoreCardSchema,
                UpdatedDate = GETDATE()
            WHERE JobId = @JobId;
            
            SELECT 200 AS ResultStatus, 'Score Card updated successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            INSERT INTO Tracket_Master_JobScoreCards (JobId, ScoreCardSchema, IsActive, IsDeleted, CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, SourceFrom)
            VALUES (@JobId, @ScoreCardSchema, 1, 0, 'System', GETDATE(), 'System', GETDATE(), 'Web');
            
            SELECT 200 AS ResultStatus, 'Score Card saved successfully' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE USP_GetJobScoreCard
    @JobId INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT ScoreCardSchema FROM Tracket_Master_JobScoreCards WHERE JobId = @JobId AND IsDeleted = 0;
END
GO
