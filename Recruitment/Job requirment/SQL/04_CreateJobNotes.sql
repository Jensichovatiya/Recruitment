-- =============================================
-- Migration: Create Job Notes Procedures using existing JobNotes table
-- =============================================

-- 1. Procedure to Add a Job Note
CREATE OR ALTER PROCEDURE [dbo].[USP_AddJobNote]
    @JobId BIGINT,
    @NoteText NVARCHAR(MAX),
    @CreatedBy NVARCHAR(200)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        INSERT INTO JobNotes (JobId, Content, CreatedBy, CreatedDate, IsDeleted)
        VALUES (@JobId, @NoteText, @CreatedBy, GETDATE(), 0);

        SELECT 200 AS ResultStatus, 'Note added successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 2. Procedure to Get Job Notes
CREATE OR ALTER PROCEDURE [dbo].[USP_GetJobNotes]
    @JobId NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualJobId BIGINT;
        SELECT @ActualJobId = JobId FROM Tracket_Master_job 
        WHERE (TRY_CAST(@JobId AS UNIQUEIDENTIFIER) IS NOT NULL AND Guid = TRY_CAST(@JobId AS UNIQUEIDENTIFIER))
           OR CAST(JobId AS NVARCHAR(100)) = @JobId;

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        SELECT 
            NoteId, 
            JobId, 
            Content AS NoteText, 
            CreatedBy AS UserName, 
            CONVERT(NVARCHAR(30), CreatedDate, 126) AS CreatedDate
        FROM JobNotes
        WHERE JobId = @ActualJobId AND ISNULL(IsDeleted, 0) = 0
        ORDER BY CreatedDate DESC;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- 3. Procedure to Delete a Job Note
CREATE OR ALTER PROCEDURE [dbo].[USP_DeleteJobNote]
    @JobId BIGINT,
    @NoteId BIGINT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        UPDATE JobNotes
        SET IsDeleted = 1, UpdatedDate = GETDATE()
        WHERE JobId = @JobId AND NoteId = @NoteId;

        IF @@ROWCOUNT > 0
            SELECT 200 AS ResultStatus, 'Note deleted successfully' AS ResultMessage;
        ELSE
            SELECT 404 AS ResultStatus, 'Note not found' AS ResultMessage;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
