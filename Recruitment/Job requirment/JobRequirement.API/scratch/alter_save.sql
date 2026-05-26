USE [Job Recruitment]
GO

ALTER PROCEDURE USP_SaveJobForm
    @JobId BIGINT,
    @FormSchema NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        IF EXISTS (SELECT 1 FROM JobApplicationForms WHERE JobId = @JobId)
        BEGIN
            UPDATE JobApplicationForms
            SET FormSchema = @FormSchema,
                UpdatedAt = GETDATE()
            WHERE JobId = @JobId;
        END
        ELSE
        BEGIN
            INSERT INTO JobApplicationForms (JobId, FormSchema, CreatedAt, UpdatedAt)
            VALUES (@JobId, @FormSchema, GETDATE(), GETDATE());
        END
        
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
