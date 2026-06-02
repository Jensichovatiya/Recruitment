USE TutorDB;
GO

CREATE OR ALTER PROCEDURE USP_Candidate_GetEnrolledCourses
    @CandidateID INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Return the list of enrolled courses with dynamic next lesson calculation
    SELECT 
        CAST(TC.CourseID AS VARCHAR(10)) AS id,
        C.CourseTitle AS title,
        T.FullName AS tutor,
        TC.Progress AS progress,
        ISNULL(TC.CompletedLessons, '[]') AS completedLessons,
        ISNULL(NextLesson.LessonTitle, 'Course Completed') AS [next]
    FROM Tracket_Candidate_Courses TC
    JOIN Tracket_Master_Course C ON TC.CourseID = C.CourseID
    JOIN Tracket_Master_TutorApplication T ON TC.TutorID = T.TutorID
    LEFT JOIN (
        SELECT C.CourseID, COUNT(*) AS TotalLessons
        FROM Tracket_Master_Course C
        CROSS APPLY OPENJSON(C.CurriculumData) Sec
        CROSS APPLY OPENJSON(JSON_QUERY(Sec.value, '$.lessons')) Les
        GROUP BY C.CourseID
    ) CTL ON C.CourseID = CTL.CourseID
    LEFT JOIN (
        SELECT 
            C.CourseID, 
            JSON_VALUE(Les.value, '$.title') AS LessonTitle,
            ROW_NUMBER() OVER (PARTITION BY C.CourseID ORDER BY CAST(Sec.[key] AS INT), CAST(Les.[key] AS INT)) AS LessonSeq
        FROM Tracket_Master_Course C
        CROSS APPLY OPENJSON(C.CurriculumData) Sec
        CROSS APPLY OPENJSON(JSON_QUERY(Sec.value, '$.lessons')) Les
    ) NextLesson ON C.CourseID = NextLesson.CourseID 
        AND NextLesson.LessonSeq = (CASE WHEN TC.Progress = 100 THEN 0 ELSE CAST(ROUND((TC.Progress / 100.0) * CTL.TotalLessons, 0) AS INT) + 1 END)
    WHERE TC.CandidateID = @CandidateID;

    -- Return status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

END
GO
