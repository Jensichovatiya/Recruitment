USE TutorDB;
GO

-- 1. Create Activity Table if not exists
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Student_Activity]') AND type in (N'U'))
BEGIN
    CREATE TABLE Tracket_Student_Activity (
        ActivityID INT IDENTITY(1,1) PRIMARY KEY,
        CandidateID INT NOT NULL,
        ActivityType NVARCHAR(50), -- 'lesson', 'quiz', 'enrolled', 'comment'
        ActivityLabel NVARCHAR(200),
        ActivityDetail NVARCHAR(500),
        CreatedAt DATETIME DEFAULT GETDATE()
    );
    
    -- Insert some dummy data for testing
    INSERT INTO Tracket_Student_Activity (CandidateID, ActivityType, ActivityLabel, ActivityDetail)
    VALUES 
    (1, 'enrolled', 'Enrolled in React.js Mastery', 'Started their learning journey'),
    (1, 'lesson', 'Completed: Introduction to Hooks', 'Watched 15 mins of video'),
    (1, 'quiz', 'Passed: State Management Quiz', 'Scored 90% on first attempt');
END
GO

-- 2. Procedure to Get Activity
CREATE OR ALTER PROCEDURE USP_Student_GetActivity
    @CandidateID INT
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
    
    -- Data
    SELECT 
        ActivityID AS Id,
        ActivityType AS [Type],
        ActivityLabel AS Label,
        ActivityDetail AS Detail,
        FORMAT(CreatedAt, 'MMM dd, h:mm tt') AS [At]
    FROM Tracket_Student_Activity
    WHERE CandidateID = @CandidateID
    ORDER BY CreatedAt DESC;
END
GO
