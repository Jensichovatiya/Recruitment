USE TutorDB;
GO

-- 1. Add column if it doesn't exist
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Candidate_Courses') AND name = 'CompletedLessons')
BEGIN
    ALTER TABLE Tracket_Candidate_Courses ADD CompletedLessons NVARCHAR(MAX) DEFAULT '[]';
END
GO

-- 2. Procedure to update progress
CREATE OR ALTER PROCEDURE USP_Candidate_UpdateProgress
    @CandidateID INT,
    @CourseID INT,
    @Progress INT,
    @CompletedLessons NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE Tracket_Candidate_Courses
    SET Progress = @Progress,
        CompletedLessons = @CompletedLessons,
        [Status] = CASE WHEN @Progress = 100 THEN 'completed' ELSE 'active' END
    WHERE CandidateID = @CandidateID 
      AND CourseID = @CourseID;

    SELECT 200 AS ResultStatus, 'Progress updated successfully' AS ResultMessage;
END
GO
