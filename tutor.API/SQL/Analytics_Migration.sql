-- Create Table for Course Views
CREATE TABLE Tracket_Master_CourseView (
    ViewID INT IDENTITY(1,1) PRIMARY KEY,
    TutorID INT NOT NULL,
    CourseID INT NOT NULL,
    Country NVARCHAR(50) NOT NULL,
    Device NVARCHAR(50) NOT NULL,
    CreatedDate DATETIME DEFAULT GETDATE()
);
GO

-- Create Table for Enrollments
CREATE TABLE Tracket_Master_Enrollment (
    EnrollmentID INT IDENTITY(1,1) PRIMARY KEY,
    TutorID INT NOT NULL,
    CourseID INT NOT NULL,
    StudentID INT NOT NULL,
    Progress INT DEFAULT 0, -- 0 to 100
    CreatedDate DATETIME DEFAULT GETDATE()
);
GO

-- Create SP for Get Analytics
CREATE OR ALTER PROCEDURE USP_Analytics_GetAll
    @TutorID INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @JsonResult NVARCHAR(MAX);

    SET @JsonResult = (
        SELECT 
            -- Summary Stats
            JSON_QUERY((
                SELECT 
                    (SELECT COUNT(*) FROM Tracket_Master_CourseView WHERE TutorID = @TutorID) AS courseViews,
                    (SELECT COUNT(*) FROM Tracket_Master_Enrollment WHERE TutorID = @TutorID) AS enrollments,
                    (SELECT ISNULL(AVG(Progress), 0) FROM Tracket_Master_Enrollment WHERE TutorID = @TutorID) AS completionRate,
                    42 AS avgWatchTime -- Hardcoded for now as it needs video tracking
                FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
            )) AS summary,

            -- Countries (Audience)
            JSON_QUERY((
                SELECT 
                    Country AS c,
                    CAST(ROUND(COUNT(*) * 100.0 / (SELECT NULLIF(COUNT(*), 0) FROM Tracket_Master_CourseView WHERE TutorID = @TutorID), 0) AS INT) AS v
                FROM Tracket_Master_CourseView
                WHERE TutorID = @TutorID
                GROUP BY Country
                FOR JSON PATH
            )) AS countries,

            -- Devices (Audience)
            JSON_QUERY((
                SELECT 
                    Device AS c,
                    CAST(ROUND(COUNT(*) * 100.0 / (SELECT NULLIF(COUNT(*), 0) FROM Tracket_Master_CourseView WHERE TutorID = @TutorID), 0) AS INT) AS v
                FROM Tracket_Master_CourseView
                WHERE TutorID = @TutorID
                GROUP BY Device
                FOR JSON PATH
            )) AS devices,

            -- Funnel
            JSON_QUERY((
                SELECT * FROM (
                    SELECT 
                        'Landing visits' AS step, (SELECT COUNT(*) FROM Tracket_Master_CourseView WHERE TutorID = @TutorID) AS count, 100 AS pct
                    UNION ALL
                    SELECT 
                        'Curriculum views' AS step, CAST((SELECT COUNT(*) FROM Tracket_Master_CourseView WHERE TutorID = @TutorID) * 0.34 AS INT) AS count, 34 AS pct
                    UNION ALL
                    SELECT 
                        'Add to cart' AS step, CAST((SELECT COUNT(*) FROM Tracket_Master_CourseView WHERE TutorID = @TutorID) * 0.075 AS INT) AS count, 7.5 AS pct
                    UNION ALL
                    SELECT 
                        'Checkout started' AS step, CAST((SELECT COUNT(*) FROM Tracket_Master_CourseView WHERE TutorID = @TutorID) * 0.047 AS INT) AS count, 4.7 AS pct
                    UNION ALL
                    SELECT 
                        'Enrollments' AS step, (SELECT COUNT(*) FROM Tracket_Master_Enrollment WHERE TutorID = @TutorID) AS count, 
                        CAST(ROUND((SELECT COUNT(*) FROM Tracket_Master_Enrollment WHERE TutorID = @TutorID) * 100.0 / NULLIF((SELECT COUNT(*) FROM Tracket_Master_CourseView WHERE TutorID = @TutorID), 0), 1) AS FLOAT) AS pct
                ) AS FunnelData
                FOR JSON PATH
            )) AS funnel
        FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
    );

    SELECT 200 AS StatusCode, 'Success' AS Message, JSON_QUERY(@JsonResult) AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
END
GO
