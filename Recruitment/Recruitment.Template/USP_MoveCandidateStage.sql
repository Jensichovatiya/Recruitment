CREATE OR ALTER PROCEDURE [dbo].[USP_MoveCandidateStage]
    @CandidateId INT,
    @StageId INT,
    @Rating INT,
    @Notes NVARCHAR(MAX),
    @ProcessedBy NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        -- 1. Update Candidate Current Stage
        UPDATE Tracket_Master_Candidate 
        SET CurrentStageId = @StageId, 
            Rating = @Rating,
            UpdatedBy = @ProcessedBy, 
            UpdatedDate = GETDATE()
        WHERE CandidateId = @CandidateId;

        -- 2. Update Candidate Stage tracking
        UPDATE Tracket_Master_CandidateStage 
        SET IsCurrent = 0 
        WHERE CandidateId = @CandidateId;

        IF EXISTS (SELECT 1 FROM Tracket_Master_CandidateStage WHERE CandidateId = @CandidateId AND StageId = @StageId)
        BEGIN
            UPDATE Tracket_Master_CandidateStage 
            SET IsCurrent = 1, 
                UpdatedBy = @ProcessedBy, 
                UpdatedDate = GETDATE() 
            WHERE CandidateId = @CandidateId AND StageId = @StageId;
        END
        ELSE
        BEGIN
            INSERT INTO Tracket_Master_CandidateStage (CandidateId, StageId, IsCurrent, CreatedBy, CreatedDate)
            VALUES (@CandidateId, @StageId, 1, @ProcessedBy, GETDATE());
        END

        -- 3. Insert into History Table
        INSERT INTO Tracket_Candidate_Pipeline_History (CandidateId, StageId, Rating, Notes, ProcessedBy, CreatedDate)
        VALUES (@CandidateId, @StageId, @Rating, @Notes, @ProcessedBy, GETDATE());

        COMMIT TRANSACTION;

        SELECT 200 AS ResultStatus, 'Stage moved successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
