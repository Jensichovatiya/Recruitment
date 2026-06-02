-- =============================================
-- USP_GetAllAssessments
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[USP_GetAllAssessments]
(
@PageNumber INT = 1,
@PageSize INT = 20,
@StatusFilter NVARCHAR(50) = NULL
)
AS
BEGIN
SET NOCOUNT ON;

SELECT 
    200 AS ResultStatus,
    'Assessments fetched successfully' AS ResultMessage;

SELECT 
    AssessmentId,
    Guid,
    Title,
    Description,
    DurationMinutes,
    PassingScore,
    Status,
    SourceModule,
    CreatedDate,
    (SELECT COUNT(1) FROM [dbo].[Tracket_Master_Assessment_Question] q WHERE q.AssessmentId = a.AssessmentId AND q.IsDeleted = 0) AS QuestionsCount,
    (SELECT ISNULL(SUM(Points), 0) FROM [dbo].[Tracket_Master_Assessment_Question] q WHERE q.AssessmentId = a.AssessmentId AND q.IsDeleted = 0) AS MaxScore
FROM [dbo].[Tracket_Master_Assessment] a
WHERE a.IsDeleted = 0
AND (@StatusFilter IS NULL OR a.Status = @StatusFilter)
ORDER BY CreatedDate DESC
OFFSET (@PageNumber - 1) * @PageSize ROWS
FETCH NEXT @PageSize ROWS ONLY;

SELECT 
    COUNT(1) AS TotalRecords
FROM [dbo].[Tracket_Master_Assessment]
WHERE IsDeleted = 0;


END
GO

-- =============================================
-- USP_GetAssessmentByGuid
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[USP_GetAssessmentByGuid]
(
@Guid UNIQUEIDENTIFIER
)
AS
BEGIN
SET NOCOUNT ON;


DECLARE @AssessmentId BIGINT;

SELECT 
    @AssessmentId = AssessmentId
FROM [dbo].[Tracket_Master_Assessment]
WHERE Guid = @Guid
AND IsDeleted = 0;

IF @AssessmentId IS NULL
BEGIN
    SELECT 
        404 AS ResultStatus,
        'Assessment not found' AS ResultMessage;
    RETURN;
END

SELECT 
    200 AS ResultStatus,
    'Success' AS ResultMessage;

SELECT 
    AssessmentId,
    Guid,
    Title,
    Description,
    DurationMinutes,
    PassingScore,
    Status,
    SourceModule
FROM [dbo].[Tracket_Master_Assessment]
WHERE AssessmentId = @AssessmentId
AND IsDeleted = 0;

-- IMPORTANT:
-- CorrectAnswer included for auto-grading and recruiter editing
SELECT 
    QuestionId,
    Guid,
    AssessmentId,
    QuestionText,
    QuestionType,
    OptionsJson,
    Points,
    OrderNo,
    CorrectAnswer
FROM [dbo].[Tracket_Master_Assessment_Question]
WHERE AssessmentId = @AssessmentId
AND IsDeleted = 0
ORDER BY OrderNo;


END
GO

-- =============================================
-- USP_AddEditAssessment
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[USP_AddEditAssessment]
(
@JsonData NVARCHAR(MAX)
)
AS
BEGIN
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF ISJSON(@JsonData) <> 1
BEGIN
    SELECT 
        400 AS ResultStatus,
        'Invalid JSON format' AS ResultMessage;
    RETURN;
END

BEGIN TRY

    BEGIN TRANSACTION;

    DECLARE @Guid UNIQUEIDENTIFIER = TRY_CAST(JSON_VALUE(@JsonData, '$.guid') AS UNIQUEIDENTIFIER);

    DECLARE @Title NVARCHAR(255) = JSON_VALUE(@JsonData, '$.title');

    DECLARE @Description NVARCHAR(MAX) = JSON_VALUE(@JsonData, '$.description');

    DECLARE @DurationMinutes INT =
        TRY_CAST(JSON_VALUE(@JsonData, '$.durationMinutes') AS INT);

    DECLARE @PassingScore DECIMAL(5,2) =
        TRY_CAST(JSON_VALUE(@JsonData, '$.passingScore') AS DECIMAL(5,2));

    DECLARE @Status NVARCHAR(50) =
        JSON_VALUE(@JsonData, '$.status');

    DECLARE @SourceModule NVARCHAR(50) =
        JSON_VALUE(@JsonData, '$.sourceModule');

    DECLARE @CreatedBy BIGINT =
        TRY_CAST(JSON_VALUE(@JsonData, '$.createdBy') AS BIGINT);

    DECLARE @QuestionsJson NVARCHAR(MAX) =
        JSON_QUERY(@JsonData, '$.questions');

    DECLARE @AssessmentId BIGINT;

    -- =============================================
    -- VALIDATION
    -- =============================================

    IF ISNULL(@Title, '') = ''
    BEGIN
        SELECT 
            400 AS ResultStatus,
            'Title is required' AS ResultMessage;
        RETURN;
    END

    IF @DurationMinutes < 0
    BEGIN
        SELECT 
            400 AS ResultStatus,
            'DurationMinutes cannot be negative' AS ResultMessage;
        RETURN;
    END

    IF @PassingScore < 0
    BEGIN
        SELECT 
            400 AS ResultStatus,
            'PassingScore cannot be negative' AS ResultMessage;
        RETURN;
    END

    -- =============================================
    -- INSERT
    -- =============================================

    IF @Guid IS NULL
    BEGIN

        INSERT INTO [dbo].[Tracket_Master_Assessment]
        (
            Title,
            Description,
            DurationMinutes,
            PassingScore,
            Status,
            SourceModule,
            CreatedBy
        )
        VALUES
        (
            @Title,
            @Description,
            @DurationMinutes,
            @PassingScore,
            @Status,
            @SourceModule,
            @CreatedBy
        );

        SET @AssessmentId = SCOPE_IDENTITY();

        SELECT 
            @Guid = Guid
        FROM [dbo].[Tracket_Master_Assessment]
        WHERE AssessmentId = @AssessmentId;

    END
    ELSE
    BEGIN

        IF NOT EXISTS
        (
            SELECT 1
            FROM [dbo].[Tracket_Master_Assessment]
            WHERE Guid = @Guid
            AND IsDeleted = 0
        )
        BEGIN
            SELECT 
                404 AS ResultStatus,
                'Assessment not found' AS ResultMessage;
            RETURN;
        END

        UPDATE [dbo].[Tracket_Master_Assessment]
        SET
            Title = @Title,
            Description = @Description,
            DurationMinutes = @DurationMinutes,
            PassingScore = @PassingScore,
            Status = @Status,
            SourceModule = @SourceModule,
            UpdatedBy = @CreatedBy,
            UpdatedDate = SYSUTCDATETIME()
        WHERE Guid = @Guid
        AND IsDeleted = 0;

        SELECT 
            @AssessmentId = AssessmentId
        FROM [dbo].[Tracket_Master_Assessment]
        WHERE Guid = @Guid;

    END

    -- =============================================
    -- QUESTIONS PROCESSING
    -- =============================================

    IF @QuestionsJson IS NOT NULL
        AND ISJSON(@QuestionsJson) = 1
    BEGIN

        CREATE TABLE #IncomingQuestions
        (
            Guid UNIQUEIDENTIFIER,
            QuestionText NVARCHAR(MAX),
            QuestionType NVARCHAR(50),
            OptionsJson NVARCHAR(MAX),
            CorrectAnswer NVARCHAR(MAX),
            Points DECIMAL(5,2),
            OrderNo INT
        );

        INSERT INTO #IncomingQuestions
        (
            Guid,
            QuestionText,
            QuestionType,
            OptionsJson,
            CorrectAnswer,
            Points,
            OrderNo
        )
        SELECT
            TRY_CAST(JSON_VALUE(value, '$.guid') AS UNIQUEIDENTIFIER),

            JSON_VALUE(value, '$.questionText'),

            JSON_VALUE(value, '$.questionType'),

            JSON_QUERY(value, '$.options'),

            JSON_VALUE(value, '$.correctAnswer'),

            ISNULL(
                TRY_CAST(JSON_VALUE(value, '$.points') AS DECIMAL(5,2)),
                1
            ),

            ISNULL(
                TRY_CAST(JSON_VALUE(value, '$.orderNo') AS INT),
                0
            )

        FROM OPENJSON(@QuestionsJson);

        -- =============================================
        -- VALIDATE QUESTION TYPES
        -- =============================================

        IF EXISTS
        (
            SELECT 1
            FROM #IncomingQuestions
            WHERE QuestionType NOT IN
            (
                'MultipleChoice',
                'TrueFalse',
                'ShortAnswer',
                'Rating'
            )
        )
        BEGIN
            SELECT 
                400 AS ResultStatus,
                'Invalid QuestionType detected' AS ResultMessage;

            DROP TABLE #IncomingQuestions;
            RETURN;
        END

        -- =============================================
        -- SOFT DELETE REMOVED QUESTIONS
        -- =============================================

        UPDATE q
        SET
            q.IsDeleted = 1,
            q.UpdatedBy = @CreatedBy,
            q.UpdatedDate = SYSUTCDATETIME()
        FROM [dbo].[Tracket_Master_Assessment_Question] q
        WHERE q.AssessmentId = @AssessmentId
        AND q.IsDeleted = 0
        AND NOT EXISTS
        (
            SELECT 1
            FROM #IncomingQuestions iq
            WHERE iq.Guid = q.Guid
        );

        -- =============================================
        -- UPDATE EXISTING QUESTIONS
        -- =============================================

        UPDATE q
        SET
            q.QuestionText = iq.QuestionText,
            q.QuestionType = iq.QuestionType,
            q.OptionsJson = iq.OptionsJson,
            q.CorrectAnswer = iq.CorrectAnswer,
            q.Points = iq.Points,
            q.OrderNo = iq.OrderNo,
            q.UpdatedBy = @CreatedBy,
            q.UpdatedDate = SYSUTCDATETIME(),
            q.IsDeleted = 0
        FROM [dbo].[Tracket_Master_Assessment_Question] q
        INNER JOIN #IncomingQuestions iq
            ON q.Guid = iq.Guid
        WHERE q.AssessmentId = @AssessmentId;

        -- =============================================
        -- INSERT NEW QUESTIONS
        -- =============================================

        INSERT INTO [dbo].[Tracket_Master_Assessment_Question]
        (
            AssessmentId,
            QuestionText,
            QuestionType,
            OptionsJson,
            CorrectAnswer,
            Points,
            OrderNo,
            CreatedBy
        )
        SELECT
            @AssessmentId,
            QuestionText,
            QuestionType,
            OptionsJson,
            CorrectAnswer,
            Points,
            OrderNo,
            @CreatedBy
        FROM #IncomingQuestions
        WHERE Guid IS NULL;

        DROP TABLE #IncomingQuestions;

    END

    COMMIT TRANSACTION;

    SELECT 
        200 AS ResultStatus,
        'Saved successfully' AS ResultMessage;

    SELECT
        AssessmentId,
        Guid,
        Title,
        Description,
        DurationMinutes,
        PassingScore,
        Status,
        SourceModule
    FROM [dbo].[Tracket_Master_Assessment]
    WHERE AssessmentId = @AssessmentId;

END TRY
BEGIN CATCH

    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;

    SELECT
        500 AS ResultStatus,
        ERROR_MESSAGE() AS ResultMessage;

END CATCH


END
GO

-- =============================================
-- USP_DeleteAssessment
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[USP_DeleteAssessment]
(
@Guid UNIQUEIDENTIFIER,
@DeletedBy BIGINT
)
AS
BEGIN
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF NOT EXISTS
(
    SELECT 1
    FROM [dbo].[Tracket_Master_Assessment]
    WHERE Guid = @Guid
    AND IsDeleted = 0
)
BEGIN
    SELECT 
        404 AS ResultStatus,
        'Assessment not found' AS ResultMessage;
    RETURN;
END

UPDATE [dbo].[Tracket_Master_Assessment]
SET
    IsDeleted = 1,
    UpdatedBy = @DeletedBy,
    UpdatedDate = SYSUTCDATETIME()
WHERE Guid = @Guid;

SELECT 
    200 AS ResultStatus,
    'Deleted successfully' AS ResultMessage;


END
GO

-- =============================================
-- Description: Start Assessment Attempt
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[USP_StartAssessmentAttempt]
    @AssessmentGuid UNIQUEIDENTIFIER,
    @CandidateId BIGINT,
    @JobId BIGINT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @AssessmentId BIGINT;
    SELECT @AssessmentId = AssessmentId FROM [dbo].[Tracket_Master_Assessment] WHERE Guid = @AssessmentGuid;

    IF @AssessmentId IS NULL
    BEGIN
        SELECT 404 AS ResultStatus, 'Assessment not found' AS ResultMessage;
        RETURN;
    END

    DECLARE @AttemptGuid UNIQUEIDENTIFIER;
    DECLARE @Status NVARCHAR(50);

    SELECT TOP 1 
        @AttemptGuid = Guid, 
        @Status = Status 
    FROM [dbo].[Tracket_Master_Assessment_Attempt]
    WHERE AssessmentId = @AssessmentId AND CandidateId = @CandidateId AND Status IN ('Assigned', 'InProgress') AND IsDeleted = 0
    ORDER BY AttemptId DESC;

    IF @AttemptGuid IS NOT NULL
    BEGIN
        IF @Status = 'Assigned'
        BEGIN
            UPDATE [dbo].[Tracket_Master_Assessment_Attempt]
            SET Status = 'InProgress', StartedAt = SYSUTCDATETIME()
            WHERE Guid = @AttemptGuid;
        END
    END
    ELSE
    BEGIN
        INSERT INTO [dbo].[Tracket_Master_Assessment_Attempt]
            (AssessmentId, CandidateId, JobId, Status, StartedAt)
        VALUES 
            (@AssessmentId, @CandidateId, @JobId, 'InProgress', SYSUTCDATETIME());
            
        SELECT @AttemptGuid = Guid FROM [dbo].[Tracket_Master_Assessment_Attempt] WHERE AttemptId = SCOPE_IDENTITY();
    END

    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    SELECT 
        AttemptId, Guid, AssessmentId, CandidateId, JobId, Status, Score, AnswersJson, StartedAt, CompletedAt 
    FROM [dbo].[Tracket_Master_Assessment_Attempt]
    WHERE Guid = @AttemptGuid;
END
GO

-- =============================================
-- Description: Save Assessment Attempt Answers
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[USP_SaveAssessmentAttemptAnswers]
    @AttemptGuid UNIQUEIDENTIFIER,
    @AnswersJson NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE [dbo].[Tracket_Master_Assessment_Attempt]
    SET AnswersJson = @AnswersJson, UpdatedDate = SYSUTCDATETIME()
    WHERE Guid = @AttemptGuid;
    
    SELECT 200 AS ResultStatus, 'Answers saved successfully' AS ResultMessage;
END
GO

-- =============================================
-- Description: Get Attempt Result by Guid
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[USP_GetAttemptResult]
    @AttemptGuid UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
    
    SELECT 
        a.AttemptId, a.Guid, a.AssessmentId, a.CandidateId, a.JobId, 
        a.Status, a.Score, a.AnswersJson, a.StartedAt, a.CompletedAt,
        ass.Guid AS AssessmentGuid
    FROM [dbo].[Tracket_Master_Assessment_Attempt] a
    INNER JOIN [dbo].[Tracket_Master_Assessment] ass ON a.AssessmentId = ass.AssessmentId
    WHERE a.Guid = @AttemptGuid;
END
GO

-- =============================================
-- Description: Update Attempt Score
-- =============================================
CREATE OR ALTER PROCEDURE [dbo].[USP_UpdateAttemptScore]
    @AttemptGuid UNIQUEIDENTIFIER,
    @Status NVARCHAR(50),
    @Score DECIMAL(5,2)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE [dbo].[Tracket_Master_Assessment_Attempt]
    SET Status = @Status, Score = @Score, CompletedAt = ISNULL(CompletedAt, SYSUTCDATETIME()), UpdatedDate = SYSUTCDATETIME()
    WHERE Guid = @AttemptGuid;
    
    SELECT 200 AS ResultStatus, 'Score updated successfully' AS ResultMessage;
END
GO
