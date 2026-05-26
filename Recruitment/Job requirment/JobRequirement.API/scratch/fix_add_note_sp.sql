
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_AddCandidateStageNote]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_AddCandidateStageNote]
GO

CREATE PROCEDURE [dbo].[USP_AddCandidateStageNote]
    @CandidateId INT,
    @StageId INT,
    @NoteText NVARCHAR(MAX),
    @CreatedBy NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        -- Perform INSERT only (No update/overwrite) to maintain history
        INSERT INTO Tracket_Master_CandidateStageNotes (
            CandidateId, 
            StageId, 
            NoteText, 
            CreatedBy, 
            CreatedDate
        )
        VALUES (
            @CandidateId, 
            @StageId, 
            @NoteText, 
            @CreatedBy, 
            GETDATE()
        );

        -- Return the newly added note for immediate UI update if needed
        SELECT 
            200 AS ResultStatus, 
            'Note added successfully' AS ResultMessage,
            SCOPE_IDENTITY() AS NoteId,
            @NoteText AS NoteText,
            @CreatedBy AS CreatedBy,
            GETDATE() AS CreatedDate;
            
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
