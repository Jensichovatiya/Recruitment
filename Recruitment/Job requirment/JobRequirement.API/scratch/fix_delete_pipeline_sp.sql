-- Fix USP_DeletePipeline stored procedure to match service expectations
-- Issues: 
-- 1. Missing @ForceDelete parameter
-- 2. Returns JSON but service expects regular result set with ResultStatus and ResultMessage

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_DeletePipeline]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_DeletePipeline]
GO

CREATE PROCEDURE [dbo].[USP_DeletePipeline]
    @PipelineId BIGINT,
    @ForceDelete BIT = 0
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        -- Validate PipelineId
        IF @PipelineId IS NULL OR @PipelineId <= 0
        BEGIN
            SELECT 400 AS ResultStatus, 'PipelineId must be greater than 0' AS ResultMessage;
            RETURN;
        END

        -- Check if pipeline exists
        IF NOT EXISTS (SELECT 1 FROM Tracket_Master_Pipeline WHERE PipelineId = @PipelineId AND ISNULL(IsDeleted, 0) = 0)
        BEGIN
            SELECT 404 AS ResultStatus, 'Pipeline not found' AS ResultMessage;
            RETURN;
        END

        -- Check if pipeline has jobs assigned
        DECLARE @JobCount INT;
        SELECT @JobCount = COUNT(*) FROM Tracket_Master_job WHERE JobPipelineId = @PipelineId AND ISNULL(IsDeleted, 0) = 0;

        IF @JobCount > 0 AND @ForceDelete = 0
        BEGIN
            SELECT 400 AS ResultStatus, CONCAT('Cannot delete pipeline. It has ', @JobCount, ' job(s) assigned. Use forceDelete=true to delete.') AS ResultMessage;
            RETURN;
        END

        BEGIN TRANSACTION;

        -- If force delete, soft delete associated jobs and their candidates
        IF @ForceDelete = 1
        BEGIN
            -- Soft delete jobs assigned to this pipeline
            UPDATE Tracket_Master_job
            SET IsDeleted = 1, UpdatedDate = GETDATE()
            WHERE JobPipelineId = @PipelineId AND ISNULL(IsDeleted, 0) = 0;

            -- Soft delete candidates for those jobs
            UPDATE c
            SET c.IsDeleted = 1, c.UpdatedDate = GETDATE()
            FROM Tracket_Master_Candidate c
            INNER JOIN Tracket_Master_job j ON c.JobId = j.JobId
            WHERE j.JobPipelineId = @PipelineId AND ISNULL(c.IsDeleted, 0) = 0;
        END

        -- Soft delete pipeline-stage mappings
        UPDATE Tracket_Master_PipelineStage
        SET IsDeleted = 1, UpdatedDate = GETDATE()
        WHERE PipelineId = @PipelineId AND ISNULL(IsDeleted, 0) = 0;

        -- Soft delete pipeline
        UPDATE Tracket_Master_Pipeline
        SET IsDeleted = 1, UpdatedDate = GETDATE()
        WHERE PipelineId = @PipelineId;

        COMMIT TRANSACTION;

        SELECT 200 AS ResultStatus, 'Pipeline deleted successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
