
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_MoveCandidateStage]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_MoveCandidateStage]
GO

CREATE PROCEDURE [dbo].[USP_MoveCandidateStage]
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

        -- 1. Update Candidate Current Stage in Master table
        UPDATE Tracket_Master_Candidate
        SET CurrentStageId = @StageId,
            Rating = @Rating,
            UpdatedBy = @ProcessedBy,
            UpdatedDate = GETDATE()
        WHERE CandidateId = @CandidateId;

        -- 2. Update CandidateStage tracking (mark all as not current)
        UPDATE Tracket_Master_CandidateStage
        SET IsCurrent = 0
        WHERE CandidateId = @CandidateId;

        -- 3. Upsert into CandidateStage tracking for the NEW stage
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

        -- 4. Insert into Pipeline History (Mandatory for tracking)
        INSERT INTO Tracket_Candidate_Pipeline_History (CandidateId, StageId, Rating, Notes, ProcessedBy, CreatedDate)
        VALUES (@CandidateId, @StageId, @Rating, @Notes, @ProcessedBy, GETDATE());

        -- 5. If Notes are provided, also insert into StageNotes table to keep feedback consistent
        IF LTRIM(RTRIM(ISNULL(@Notes, ''))) <> ''
        BEGIN
            INSERT INTO Tracket_Master_CandidateStageNotes (CandidateId, StageId, NoteText, CreatedBy, CreatedDate)
            VALUES (@CandidateId, @StageId, @Notes, @ProcessedBy, GETDATE());
        END

        COMMIT TRANSACTION;

        -- Return 200 and the updated details for frontend state refresh
        SELECT 
            200 AS ResultStatus, 
            'Stage moved successfully' AS ResultMessage,
            @StageId AS NewStageId,
            (SELECT StageName FROM Tracket_Master_stage WHERE StageId = @StageId) AS NewStageName;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
