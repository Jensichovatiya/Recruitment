USE TutorDB;
GO

CREATE OR ALTER PROCEDURE USP_Candidate_GetDashboardData
    @CandidateID INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Candidate Profile / Identity
    SELECT 
        CandidateID,
        FirstName,
        LastName,
        Email,
        Phone,
        Location,
        Dob,
        Headline,
        About,
        Website,
        Linkedin,
        Github,
        Portfolio,
        Skills,
        Languages
    FROM Tracket_Master_Candidate
    WHERE CandidateID = @CandidateID AND IsDeleted = 0;

    -- Table 2: Stats (Overall Metrics)
    DECLARE @ProfileStrength INT = 0;
    DECLARE @SectionsLeft INT = 8;
    DECLARE @ExperienceCount INT = (SELECT COUNT(*) FROM Tracket_Master_CandidateExperience WHERE CandidateID = @CandidateID AND IsDeleted = 0);
    DECLARE @EducationCount INT = (SELECT COUNT(*) FROM Tracket_Master_CandidateEducation WHERE CandidateID = @CandidateID AND IsDeleted = 0);
    DECLARE @ProjectsCount INT = (SELECT COUNT(*) FROM Tracket_Master_CandidateProjects WHERE CandidateID = @CandidateID AND IsDeleted = 0);

    -- Calculate checklist elements for profile strength
    DECLARE @HasIdentity INT = (CASE WHEN EXISTS(SELECT 1 FROM Tracket_Master_Candidate WHERE CandidateID = @CandidateID AND FirstName IS NOT NULL AND Email IS NOT NULL) THEN 1 ELSE 0 END);
    DECLARE @HasHeadline INT = (CASE WHEN EXISTS(SELECT 1 FROM Tracket_Master_Candidate WHERE CandidateID = @CandidateID AND LEN(ISNULL(Headline, '')) > 0) THEN 1 ELSE 0 END);
    DECLARE @HasAbout INT = (CASE WHEN EXISTS(SELECT 1 FROM Tracket_Master_Candidate WHERE CandidateID = @CandidateID AND LEN(ISNULL(About, '')) >= 50) THEN 1 ELSE 0 END);
    DECLARE @HasExperience INT = (CASE WHEN @ExperienceCount > 0 THEN 1 ELSE 0 END);
    DECLARE @HasEducation INT = (CASE WHEN @EducationCount > 0 THEN 1 ELSE 0 END);
    DECLARE @HasProjects INT = (CASE WHEN @ProjectsCount > 0 THEN 1 ELSE 0 END);
    DECLARE @HasSkills INT = (CASE WHEN EXISTS(SELECT 1 FROM Tracket_Master_Candidate WHERE CandidateID = @CandidateID AND LEN(ISNULL(Skills, '[]')) > 4) THEN 1 ELSE 0 END);
    DECLARE @HasSocials INT = (CASE WHEN EXISTS(SELECT 1 FROM Tracket_Master_Candidate WHERE CandidateID = @CandidateID AND (LEN(ISNULL(Linkedin, '')) > 0 OR LEN(ISNULL(Github, '')) > 0 OR LEN(ISNULL(Website, '')) > 0)) THEN 1 ELSE 0 END);

    SET @SectionsLeft = 8 - (@HasIdentity + @HasHeadline + @HasAbout + @HasExperience + @HasEducation + @HasProjects + @HasSkills + @HasSocials);
    SET @ProfileStrength = CAST(ROUND((8.0 - @SectionsLeft) / 8.0 * 100.0, 0) AS INT);

    DECLARE @AppsCount INT = (SELECT COUNT(*) FROM Tracket_Student_Activity WHERE CandidateID = @CandidateID);
    DECLARE @ActiveAppsCount INT = (SELECT COUNT(*) FROM Tracket_Student_Activity WHERE CandidateID = @CandidateID AND CreatedAt >= DATEADD(day, -7, GETDATE()));
    
    DECLARE @EnrolledCount INT = (SELECT COUNT(*) FROM Tracket_Candidate_Courses WHERE CandidateID = @CandidateID);
    DECLARE @InProgressCount INT = (SELECT COUNT(*) FROM Tracket_Candidate_Courses WHERE CandidateID = @CandidateID AND Progress < 100);

    DECLARE @CertsCount INT = (SELECT COUNT(*) FROM Tracket_Master_Certificates WHERE CandidateID = @CandidateID);
    DECLARE @CertsThisMonth INT = (SELECT COUNT(*) FROM Tracket_Master_Certificates WHERE CandidateID = @CandidateID AND CreatedDate >= DATEADD(month, -1, GETDATE()));

    SELECT 
        ISNULL(@ProfileStrength, 0) AS ProfileStrength,
        CAST(@SectionsLeft AS VARCHAR(10)) + ' sections left' AS ProfileStrengthHint,
        @AppsCount AS ApplicationsCount,
        CAST(@ActiveAppsCount AS VARCHAR(10)) + ' active' AS ApplicationsHint,
        @EnrolledCount AS EnrolledCoursesCount,
        CAST(@InProgressCount AS VARCHAR(10)) + ' in progress' AS EnrolledCoursesHint,
        @CertsCount AS CertificatesCount,
        '+' + CAST(@CertsThisMonth AS VARCHAR(10)) + ' this month' AS CertificatesHint;

    -- Table 3: Continue Learning (Enrolled Courses with Next Lesson title!)
    SELECT 
        CAST(TC.CourseID AS VARCHAR(10)) AS id,
        C.CourseTitle AS title,
        T.FullName AS tutor,
        TC.Progress AS progress,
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

    -- Table 4: Streak & Activity
    WITH UniqueDates AS (
        SELECT DISTINCT CAST(CreatedDate AS DATE) AS AttemptDate
        FROM Tracket_Candidate_MockTest_Attempts
        WHERE CandidateID = @CandidateID
    ),
    StreakCalc AS (
        SELECT AttemptDate, DATEADD(day, -ROW_NUMBER() OVER (ORDER BY AttemptDate), AttemptDate) AS GroupDate
        FROM UniqueDates
    ),
    StreakGroups AS (
        SELECT COUNT(*) AS StreakLength, MIN(AttemptDate) AS StreakStart, MAX(AttemptDate) AS StreakEnd
        FROM StreakCalc
        GROUP BY GroupDate
    )
    SELECT 
        ISNULL((
            SELECT MAX(StreakLength) 
            FROM StreakGroups 
            WHERE StreakEnd >= DATEADD(day, -1, CAST(GETDATE() AS DATE))
        ), 0) AS PracticeStreak;

    -- Table 5: Recommended Tests
    SELECT TOP 3 
        CAST(TestID AS VARCHAR(10)) AS id,
        Title,
        QuestionsCount AS q,
        CAST(DurationMinutes AS VARCHAR(10)) + ' min' AS time,
        Difficulty AS diff
    FROM Tracket_Master_MockTests
    WHERE IsActive = 1 AND IsDeleted = 0
    ORDER BY TestID ASC;

END
GO
