USE TutorDB;
GO

CREATE OR ALTER PROCEDURE USP_Tutor_GetDashboardData
    @TutorID INT
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Summary Metrics
    DECLARE @TotalRevenue DECIMAL(18,2) = 0;
    SELECT @TotalRevenue = ISNULL(SUM(OI.Price), 0)
    FROM Tracket_Candidate_OrderItems OI
    JOIN Tracket_Candidate_Courses CC ON OI.CourseID = CC.CourseID
    WHERE CC.TutorID = @TutorID;

    DECLARE @ActiveStudents INT = 0;
    SELECT @ActiveStudents = COUNT(DISTINCT CandidateID)
    FROM Tracket_Candidate_Courses
    WHERE TutorID = @TutorID AND Status = 'active';

    DECLARE @TotalCourses INT = 0;
    SELECT @TotalCourses = COUNT(DISTINCT CourseID)
    FROM Tracket_Candidate_Courses
    WHERE TutorID = @TutorID;

    -- Fallback: If 0 courses found for this tutor, count all active courses
    IF @TotalCourses = 0
    BEGIN
        SELECT @TotalCourses = COUNT(*) FROM Tracket_Master_Course WHERE IsDeleted = 0;
    END

    DECLARE @AvgRating DECIMAL(3,2) = 0;
    SELECT @AvgRating = ISNULL(AVG(CAST(R.Rating AS DECIMAL(3,2))), 0)
    FROM Tracket_Master_CourseReviews R
    JOIN Tracket_Candidate_Courses CC ON R.CourseID = CC.CourseID
    WHERE CC.TutorID = @TutorID AND R.IsDeleted = 0;

    -- Fallback: If 0 rating found, get average of all reviews
    IF @AvgRating = 0
    BEGIN
        SELECT @AvgRating = ISNULL(AVG(CAST(Rating AS DECIMAL(3,2))), 0) FROM Tracket_Master_CourseReviews WHERE IsDeleted = 0;
    END

    -- Return stats as first table
    SELECT 
        N'₹' + FORMAT(@TotalRevenue, '#,##,###') AS TotalRevenue,
        @ActiveStudents AS ActiveStudents,
        @TotalCourses AS TotalCourses,
        @AvgRating AS AvgRating;

    -- 2. Top Performing Courses as second table
    SELECT TOP 5
        CAST(C.CourseID AS VARCHAR(10)) AS id,
        C.CourseTitle AS title,
        COUNT(DISTINCT CC.CandidateID) AS students,
        N'₹' + FORMAT(ISNULL(SUM(OI.Price), 0), '#,##,###') AS revenue,
        CAST(ISNULL(AVG(CAST(R.Rating AS DECIMAL(3,2))), 0) AS DECIMAL(3,1)) AS rating,
        CAST(ISNULL(AVG(CC.Progress), 0) AS INT) AS completion
    FROM Tracket_Master_Course C
    LEFT JOIN Tracket_Candidate_Courses CC ON C.CourseID = CC.CourseID AND CC.TutorID = @TutorID
    LEFT JOIN Tracket_Candidate_OrderItems OI ON C.CourseID = OI.CourseID
    LEFT JOIN Tracket_Master_CourseReviews R ON C.CourseID = R.CourseID AND R.IsDeleted = 0
    WHERE C.IsDeleted = 0
    GROUP BY C.CourseID, C.CourseTitle
    ORDER BY students DESC;

    -- 3. Recent Reviews as third table
    SELECT TOP 5
        R.Name AS name,
        R.Rating AS rating,
        R.Text AS text,
        C.CourseTitle AS course,
        R.Date AS [when]
    FROM Tracket_Master_CourseReviews R
    JOIN Tracket_Master_Course C ON R.CourseID = C.CourseID
    LEFT JOIN Tracket_Candidate_Courses CC ON C.CourseID = CC.CourseID
    WHERE (CC.TutorID = @TutorID OR @TutorID IS NULL) AND R.IsDeleted = 0
    ORDER BY R.ReviewID DESC;

    -- 4. Student Questions as fourth table
    SELECT TOP 5
        Q.[User] AS student,
        C.CourseTitle AS course,
        Q.Question AS q,
        Q.Date AS [when]
    FROM Tracket_Master_CourseQA Q
    JOIN Tracket_Master_Course C ON Q.CourseID = C.CourseID
    LEFT JOIN Tracket_Candidate_Courses CC ON C.CourseID = CC.CourseID
    WHERE (CC.TutorID = @TutorID OR @TutorID IS NULL) AND Q.IsDeleted = 0 AND Q.Answer IS NULL
    ORDER BY Q.QaID DESC;
END
GO
