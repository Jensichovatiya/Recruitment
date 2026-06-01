IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetAttemptsByCandidateId]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetAttemptsByCandidateId]
GO

CREATE PROCEDURE [dbo].[USP_GetAttemptsByCandidateId]
    @CandidateId BIGINT
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        SELECT 
            200 AS ResultStatus, 
            'Attempts fetched successfully' AS ResultMessage;

        SELECT 
            AttemptId,
            Guid,
            AssessmentId,
            CandidateId,
            JobId,
            AnswersJson,
            Score,
            Status,
            StartedAt,
            CompletedAt
        FROM [dbo].[Tracket_Master_Assessment_Attempt]
        WHERE CandidateId = @CandidateId
        ORDER BY StartedAt DESC;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
