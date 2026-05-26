CREATE OR ALTER PROCEDURE USP_UpdateJobPipeline
    @JobId INT,
    @PipelineId INT
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        IF EXISTS (SELECT 1 FROM Tracket_Master_job WHERE JobId = @JobId)
        BEGIN
            UPDATE Tracket_Master_job
            SET JobPipelineId = @PipelineId,
                UpdatedDate = GETDATE()
            WHERE JobId = @JobId;
            
            SELECT 200 AS ResultStatus, 'Pipeline updated successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            SELECT 404 AS ResultStatus, 'Job not found' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
