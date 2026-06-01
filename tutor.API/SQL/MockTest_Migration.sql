-- MockTest Tables and Procedures

-- Check if table exists
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_MockTest]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Tracket_Master_MockTest](
        [TestID] [int] IDENTITY(1,1) NOT NULL,
        [Title] [nvarchar](500) NULL,
        [Category] [nvarchar](100) NULL,
        [Difficulty] [nvarchar](50) NULL,
        [QuestionsCount] [int] NULL,
        [DurationMinutes] [int] NULL,
        [QuestionsData] [nvarchar](max) NULL,
        [CreatedByTutorID] [int] NULL,
        [IsActive] [bit] NULL,
        [IsDeleted] [bit] NULL,
        [CreatedDate] [datetime] NULL,
     CONSTRAINT [PK_Tracket_Master_MockTest] PRIMARY KEY CLUSTERED 
    (
        [TestID] ASC
    )WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON) ON [PRIMARY]
    ) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
END
GO

IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_MockTest_Attempt]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Tracket_Master_MockTest_Attempt](
        [AttemptID] [int] IDENTITY(1,1) NOT NULL,
        [TestID] [int] NOT NULL,
        [CandidateID] [int] NOT NULL,
        [Score] [int] NULL,
        [TotalQuestions] [int] NULL,
        [AnswersData] [nvarchar](max) NULL,
        [AttemptDate] [datetime] NULL,
     CONSTRAINT [PK_Tracket_Master_MockTest_Attempt] PRIMARY KEY CLUSTERED 
    (
        [AttemptID] ASC
    )
    ) ON [PRIMARY]
END
GO

-- Upsert Procedure
CREATE OR ALTER PROCEDURE USP_MockTest_Upsert
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @TestID INT;

    SELECT @TestID = JSON_VALUE(@JsonData, '$.TestID');

    IF @TestID > 0
    BEGIN
        UPDATE t
        SET
            Title = j.Title,
            Category = j.Category,
            Difficulty = j.Difficulty,
            QuestionsCount = j.QuestionsCount,
            DurationMinutes = j.DurationMinutes,
            QuestionsData = j.QuestionsData,
            IsActive = j.IsActive,
            IsDeleted = j.IsDeleted
        FROM Tracket_Master_MockTest t
        CROSS JOIN OPENJSON(@JsonData)
        WITH (
            Title NVARCHAR(500),
            Category NVARCHAR(100),
            Difficulty NVARCHAR(50),
            QuestionsCount INT,
            DurationMinutes INT,
            QuestionsData NVARCHAR(MAX),
            IsActive BIT,
            IsDeleted BIT
        ) j
        WHERE t.TestID = @TestID;
    END
    ELSE
    BEGIN
        INSERT INTO Tracket_Master_MockTest (
            Title, Category, Difficulty, QuestionsCount, DurationMinutes, QuestionsData,
            CreatedByTutorID, IsActive, IsDeleted, CreatedDate
        )
        SELECT
            Title, Category, Difficulty, QuestionsCount, DurationMinutes, QuestionsData,
            CreatedByTutorID, IsActive, IsDeleted, GETDATE()
        FROM OPENJSON(@JsonData)
        WITH (
            Title NVARCHAR(500),
            Category NVARCHAR(100),
            Difficulty NVARCHAR(50),
            QuestionsCount INT,
            DurationMinutes INT,
            QuestionsData NVARCHAR(MAX),
            CreatedByTutorID INT,
            IsActive BIT,
            IsDeleted BIT
        );

        SET @TestID = SCOPE_IDENTITY();
    END

    SELECT 200 AS ResultStatus, 'Mock Test saved successfully' AS ResultMessage, @TestID AS TestID;
END
GO

-- GetAll Procedure
CREATE OR ALTER PROCEDURE USP_MockTest_GetAll
    @CandidateID INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    SELECT 
        m.TestID, m.Title, m.Category, m.Difficulty, m.QuestionsCount, m.DurationMinutes, m.IsActive, m.IsDeleted,
        ISNULL((SELECT COUNT(*) FROM Tracket_Master_MockTest_Attempt WHERE TestID = m.TestID AND CandidateID = @CandidateID), 0) AS AttemptsCount,
        ISNULL((SELECT MAX(Score) FROM Tracket_Master_MockTest_Attempt WHERE TestID = m.TestID AND CandidateID = @CandidateID), 0) AS BestScore,
        ISNULL((SELECT COUNT(*) FROM Tracket_Master_MockTest_Attempt WHERE TestID = m.TestID), 0) AS OverallTotalAttempts,
        ISNULL((SELECT COUNT(DISTINCT CandidateID) FROM Tracket_Master_MockTest_Attempt WHERE TestID = m.TestID), 0) AS OverallTestsAttempted,
        ISNULL((SELECT AVG(CAST(Score AS DECIMAL(18,2))) FROM Tracket_Master_MockTest_Attempt WHERE TestID = m.TestID), 0) AS OverallAverageScore
    FROM Tracket_Master_MockTest m
    WHERE ISNULL(m.IsDeleted, 0) = 0
    ORDER BY m.TestID DESC;
END
GO

-- GetById Procedure
CREATE OR ALTER PROCEDURE USP_MockTest_GetById
    @TestID INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        TestID, Title, Category, Difficulty, QuestionsCount, DurationMinutes, QuestionsData, CreatedByTutorID, IsActive, IsDeleted
    FROM Tracket_Master_MockTest
    WHERE TestID = @TestID;
END
GO

-- Delete Procedure
CREATE OR ALTER PROCEDURE USP_MockTest_Delete
    @TestID INT
AS
BEGIN
    SET NOCOUNT ON;
    
    UPDATE Tracket_Master_MockTest SET IsDeleted = 1 WHERE TestID = @TestID;
    
    SELECT @@ROWCOUNT AS RowsAffected;
END
GO

-- SaveAttempt Procedure
CREATE OR ALTER PROCEDURE USP_MockTest_SaveAttempt
    @CandidateID INT,
    @TestID INT,
    @Score INT,
    @TotalQuestions INT,
    @AnswersData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO Tracket_Master_MockTest_Attempt (TestID, CandidateID, Score, TotalQuestions, AnswersData, AttemptDate)
    VALUES (@TestID, @CandidateID, @Score, @TotalQuestions, @AnswersData, GETDATE());

    SELECT SCOPE_IDENTITY() AS AttemptID;
END
GO
