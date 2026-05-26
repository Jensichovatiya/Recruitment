CREATE OR ALTER PROCEDURE [dbo].[USP_DeleteCandidate]
    @CandidateId INT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        -- 1. Check if candidate exists
        IF NOT EXISTS (SELECT 1 FROM Tracket_Master_Candidate WHERE CandidateId = @CandidateId)
        BEGIN
            SELECT 404 AS ResultStatus, 'Candidate not found' AS ResultMessage;
            ROLLBACK TRANSACTION;
            RETURN;
        END

        -- 2. Soft Delete the candidate
        UPDATE Tracket_Master_Candidate 
        SET IsDeleted = 1, 
            UpdatedDate = GETDATE()
        WHERE CandidateId = @CandidateId;

        -- 3. Optional: Soft delete related records (Education, Experience, Pipeline)
        -- Note: Usually kept for history, but IsDeleted=1 on master is enough for filtering.

        COMMIT TRANSACTION;

        SELECT 200 AS ResultStatus, 'Candidate deleted successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
