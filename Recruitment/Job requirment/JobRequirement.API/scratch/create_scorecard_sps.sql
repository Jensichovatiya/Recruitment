CREATE PROCEDURE USP_SaveJobScoreCard
    @JobId INT,
    @ScoreCardSchema NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        IF EXISTS (SELECT 1 FROM JobScoreCards WHERE JobId = @JobId)
        BEGIN
            UPDATE JobScoreCards
            SET ScoreCardSchema = @ScoreCardSchema,
                UpdatedAt = GETDATE()
            WHERE JobId = @JobId;
            
            SELECT 1 AS ResultStatus, 'Score Card updated successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            INSERT INTO JobScoreCards (JobId, ScoreCardSchema)
            VALUES (@JobId, @ScoreCardSchema);
            
            SELECT 1 AS ResultStatus, 'Score Card saved successfully' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 0 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

CREATE PROCEDURE USP_GetJobScoreCard
    @JobId INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT ScoreCardSchema FROM JobScoreCards WHERE JobId = @JobId;
END
GO
