using System;
using Microsoft.Data.SqlClient;

class Program
{
    static void Main()
    {
        string connStr = "Server=192.168.1.27;Database=TutorDB;User Id=sa;Password=sys@123;TrustServerCertificate=True;";
        using (var conn = new SqlConnection(connStr))
        {
            conn.Open();
            try {
                new SqlCommand("ALTER TABLE Tracket_Master_MockTests ADD PassMark INT NULL;", conn).ExecuteNonQuery();
                Console.WriteLine("Added PassMark column.");
            } catch (Exception e) { Console.WriteLine(e.Message); }

            try {
                new SqlCommand("ALTER TABLE Tracket_Master_MockTests ADD PointsPerQuestion INT NULL;", conn).ExecuteNonQuery();
                Console.WriteLine("Added PointsPerQuestion column.");
            } catch (Exception e) { Console.WriteLine(e.Message); }

            string sqlUpsert = @"
CREATE OR ALTER PROCEDURE [dbo].[USP_MockTest_Upsert]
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
            PassMark = j.PassMark,
            PointsPerQuestion = j.PointsPerQuestion,
            IsActive = ISNULL(j.IsActive, t.IsActive),
            IsDeleted = ISNULL(j.IsDeleted, t.IsDeleted)
        FROM Tracket_Master_MockTests t
        CROSS JOIN OPENJSON(@JsonData)
        WITH (
            Title NVARCHAR(500),
            Category NVARCHAR(100),
            Difficulty NVARCHAR(50),
            QuestionsCount INT,
            DurationMinutes INT,
            QuestionsData NVARCHAR(MAX),
            PassMark INT,
            PointsPerQuestion INT,
            IsActive BIT,
            IsDeleted BIT
        ) j
        WHERE t.TestID = @TestID;
    END
    ELSE
    BEGIN
        INSERT INTO Tracket_Master_MockTests (
            Title, Category, Difficulty, QuestionsCount, DurationMinutes, QuestionsData,
            PassMark, PointsPerQuestion,
            CreatedByTutorID, IsActive, IsDeleted, CreatedDate
        )
        SELECT
            Title, Category, Difficulty, QuestionsCount, DurationMinutes, QuestionsData,
            PassMark, PointsPerQuestion,
            CreatedByTutorID, ISNULL(IsActive, 1), ISNULL(IsDeleted, 0), GETDATE()
        FROM OPENJSON(@JsonData)
        WITH (
            Title NVARCHAR(500),
            Category NVARCHAR(100),
            Difficulty NVARCHAR(50),
            QuestionsCount INT,
            DurationMinutes INT,
            QuestionsData NVARCHAR(MAX),
            PassMark INT,
            PointsPerQuestion INT,
            CreatedByTutorID INT,
            IsActive BIT,
            IsDeleted BIT
        );

        SET @TestID = SCOPE_IDENTITY();
    END

    SELECT 200 AS ResultStatus, 'Mock Test created successfully' AS ResultMessage, @TestID AS TestID;
END
";
            new SqlCommand(sqlUpsert, conn).ExecuteNonQuery();
            Console.WriteLine("USP_MockTest_Upsert updated.");

            string sqlGet = @"
CREATE OR ALTER PROCEDURE [dbo].[USP_MockTest_GetById]
    @TestID INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        TestID,
        Title,
        Category,
        Difficulty,
        QuestionsCount,
        DurationMinutes,
        QuestionsData,
        PassMark,
        PointsPerQuestion,
        CreatedByTutorID,
        IsActive,
        IsDeleted,
        CreatedDate
    FROM Tracket_Master_MockTests
    WHERE TestID = @TestID AND IsDeleted = 0;
END
";
            new SqlCommand(sqlGet, conn).ExecuteNonQuery();
            Console.WriteLine("USP_MockTest_GetById updated.");
        }
    }
}
