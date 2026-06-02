CREATE OR ALTER PROCEDURE USP_GetJobPipelineCandidates 
    @JobId NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualJobId BIGINT;
        SELECT @ActualJobId = JobId FROM Tracket_Master_job 
        WHERE (TRY_CAST(@JobId AS UNIQUEIDENTIFIER) IS NOT NULL AND Guid = TRY_CAST(@JobId AS UNIQUEIDENTIFIER))
           OR CAST(JobId AS NVARCHAR(100)) = @JobId;

        -- Create temporary table for single result set
        DECLARE @ResultTable TABLE (
            ResultStatus INT,
            ResultMessage NVARCHAR(MAX),
            CandidateId BIGINT,
            FirstName NVARCHAR(200),
            LastName NVARCHAR(200),
            Email NVARCHAR(200),
            StageName NVARCHAR(200),
            Rating DECIMAL(18,2),
            CreatedDate NVARCHAR(100)
        );

        INSERT INTO @ResultTable (ResultStatus, ResultMessage, CandidateId, FirstName, LastName, Email, StageName, Rating, CreatedDate)
        SELECT 
            200, 'Success',
            c.CandidateId,
            c.FirstName,
            c.LastName,
            c.Email,
            ISNULL(s.StageName, 'New Applied'),
            ISNULL(c.Rating, 0),
            ISNULL(CONVERT(NVARCHAR(20), c.CreatedDate, 120), '')
        FROM Tracket_Master_Candidate c
        LEFT JOIN Tracket_Master_CandidateStage cs ON c.CandidateId = cs.CandidateId AND ISNULL(cs.IsCurrent, 0) = 1
        LEFT JOIN Tracket_Master_Stage s ON cs.StageId = s.StageId
        WHERE ISNULL(c.IsDeleted, 0) = 0 AND c.JobId = @ActualJobId; -- Fixed: Filter by JobId

        -- Ensure status row if empty
        IF NOT EXISTS (SELECT 1 FROM @ResultTable)
        BEGIN
            INSERT INTO @ResultTable (ResultStatus, ResultMessage) VALUES (200, 'Success');
        END

        SELECT * FROM @ResultTable;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage, NULL AS CandidateId, NULL AS FirstName, NULL AS LastName, NULL AS Email, NULL AS StageName, NULL AS Rating, NULL AS CreatedDate;
    END CATCH
END
GO
