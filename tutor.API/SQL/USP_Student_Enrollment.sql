USE TutorDB;
GO

-- 1. Create Enrollment Table if not exists
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Candidate_Courses]') AND type in (N'U'))
BEGIN
    CREATE TABLE Tracket_Candidate_Courses (
        EnrollmentID INT IDENTITY(1,1) PRIMARY KEY,
        CandidateID INT NOT NULL,
        CourseID INT NOT NULL,
        TutorID INT NOT NULL,
        Status NVARCHAR(50) DEFAULT 'active',
        Progress INT DEFAULT 0,
        EnrolledDate DATETIME DEFAULT GETDATE()
    );

    -- Adding dummy enrollments for Tutor 1
    -- Assuming Candidate 1 and Course 101 exist
    INSERT INTO Tracket_Candidate_Courses (CandidateID, CourseID, TutorID, Status, Progress)
    VALUES 
    (1, 101, 1, 'active', 25),
    (2, 102, 1, 'completed', 100);
END
GO

-- 2. Updated Procedure to filter by TutorID
CREATE OR ALTER PROCEDURE USP_Candidate_GetAll
    @TutorID INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Unique Students with Latest Enrollment
    WITH LatestEnrollment AS (
        SELECT 
            CandidateID, 
            CourseID, 
            TutorID,
            [Status], 
            Progress,
            ROW_NUMBER() OVER (PARTITION BY CandidateID ORDER BY EnrolledDate DESC) as rn
        FROM Tracket_Candidate_Courses
        WHERE (TutorID = @TutorID OR @TutorID IS NULL)
    )
    SELECT 
        C.CandidateID,
        C.FirstName,
        C.LastName,
        C.Email,
        C.Phone,
        C.CreatedDate,
        LE.Status,
        LE.Progress,
        CO.CourseTitle AS Course
    FROM Tracket_Master_Candidate C
    INNER JOIN LatestEnrollment LE ON C.CandidateID = LE.CandidateID AND LE.rn = 1
    LEFT JOIN Tracket_Master_Course CO ON LE.CourseID = CO.CourseID
    WHERE C.IsActive = 1 AND C.IsDeleted = 0;
END
GO
