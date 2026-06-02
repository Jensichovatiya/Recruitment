USE [Job Recruitment];
GO

-- 1. Create Table for Screening Questions with Tracket_Master_ prefix
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_JobScreeningQuestions]') AND type in (N'U'))
BEGIN
    CREATE TABLE Tracket_Master_JobScreeningQuestions (
        QuestionId BIGINT IDENTITY(1,1) PRIMARY KEY,
        JobId BIGINT NOT NULL,
        QuestionText NVARCHAR(MAX) NOT NULL,
        CreatedAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE NONCLUSTERED INDEX IX_Tracket_Master_JobScreeningQuestions_JobId ON Tracket_Master_JobScreeningQuestions(JobId);
END
GO

-- 2. SP to Save Screening Questions (Delete-Insert Pattern)
CREATE OR ALTER PROCEDURE USP_SaveJobScreeningQuestions
    @JobId BIGINT,
    @JsonData NVARCHAR(MAX) -- Expects a JSON array of strings: ["Question 1", "Question 2"]
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        -- Delete existing questions for this job
        DELETE FROM Tracket_Master_JobScreeningQuestions WHERE JobId = @JobId;

        -- Insert new questions
        INSERT INTO Tracket_Master_JobScreeningQuestions (JobId, QuestionText)
        SELECT @JobId, [value]
        FROM OPENJSON(@JsonData)
        WITH (
            [value] NVARCHAR(MAX) '$'
        );

        COMMIT TRANSACTION;
        SELECT 200 AS ResultStatus, 'Screening questions saved successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 3. SP to Get Screening Questions
CREATE OR ALTER PROCEDURE USP_GetJobScreeningQuestions
    @JobId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT QuestionText 
    FROM Tracket_Master_JobScreeningQuestions 
    WHERE JobId = @JobId 
    ORDER BY QuestionId ASC;
END
GO
