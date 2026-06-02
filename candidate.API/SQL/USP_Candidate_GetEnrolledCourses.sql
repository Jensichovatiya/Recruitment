USE TutorDB;
GO

CREATE OR ALTER PROCEDURE USP_Candidate_GetEnrolledCourses
    @CandidateID INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Return the list of enrolled courses for the candidate
    SELECT 
        CAST(C.CourseID AS VARCHAR(10)) AS id,
        C.CourseTitle AS title,
        T.FullName AS tutor,
        TC.Progress AS progress,
        ISNULL(TC.CompletedLessons, '[]') AS completedLessons,
        'Lesson ' + CAST(FLOOR(RAND() * 10) + 1 AS VARCHAR) + ': Continue Learning' AS [next]
    FROM Tracket_Candidate_Courses TC
    JOIN Tracket_Master_Course C ON TC.CourseID = C.CourseID
    JOIN Tracket_Master_TutorApplication T ON TC.TutorID = T.TutorID
    WHERE TC.CandidateID = @CandidateID;

    -- Return status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
END
GO
