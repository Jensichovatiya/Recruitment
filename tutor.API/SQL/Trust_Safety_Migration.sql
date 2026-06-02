-- =============================================
-- Tutor Trust & Safety Database Tables and SPs
-- =============================================

-- Table 1: Trust & Safety Reports
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_TrustSafetyReport')
BEGIN
    CREATE TABLE Tracket_Master_TrustSafetyReport (
        ReportID INT IDENTITY(1,1) PRIMARY KEY,
        TutorID INT NOT NULL,
        ReportedAt DATETIME DEFAULT GETDATE(),
        ReportedBy NVARCHAR(100) NOT NULL,
        TargetType NVARCHAR(20) NOT NULL, -- 'course', 'message', 'review'
        TargetTitle NVARCHAR(200) NOT NULL,
        Reason NVARCHAR(200) NOT NULL,
        Details NVARCHAR(MAX) NOT NULL,
        Status NVARCHAR(20) DEFAULT 'open', -- 'open', 'reviewing', 'resolved', 'dismissed'
        Outcome NVARCHAR(500) NULL,
        IsActive BIT DEFAULT 1,
        IsDeleted BIT DEFAULT 0,
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END
GO

-- Table 2: Policy Strikes
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_TrustSafetyStrike')
BEGIN
    CREATE TABLE Tracket_Master_TrustSafetyStrike (
        StrikeID INT IDENTITY(1,1) PRIMARY KEY,
        TutorID INT NOT NULL,
        IssuedAt DATETIME DEFAULT GETDATE(),
        Policy NVARCHAR(100) NOT NULL,
        Severity NVARCHAR(20) NOT NULL, -- 'minor', 'major'
        Description NVARCHAR(500) NOT NULL,
        ExpiresAt DATETIME NOT NULL,
        Appealable BIT DEFAULT 1,
        IsAppealed BIT DEFAULT 0,
        AppealReason NVARCHAR(MAX) NULL,
        IsActive BIT DEFAULT 1,
        IsDeleted BIT DEFAULT 0,
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END
GO

-- Table 3: Course Curriculum Review Queue
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_CourseReviewQueue')
BEGIN
    CREATE TABLE Tracket_Master_CourseReviewQueue (
        QueueID INT IDENTITY(1,1) PRIMARY KEY,
        TutorID INT NOT NULL,
        CourseTitle NVARCHAR(200) NOT NULL,
        SubmittedAt DATETIME DEFAULT GETDATE(),
        Status NVARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'changes-requested'
        Reviewer NVARCHAR(100) NULL,
        EstimatedDecisionAt DATETIME NOT NULL,
        Notes NVARCHAR(MAX) NULL,
        IsActive BIT DEFAULT 1,
        IsDeleted BIT DEFAULT 0,
        CreatedDate DATETIME DEFAULT GETDATE()
    );
END
GO

-- Seed realistic dynamic reports, strikes, and reviews for TutorID = 1
-- Clean existing seeded entries to prevent duplicates
DELETE FROM Tracket_Master_TrustSafetyReport WHERE TutorID = 1;
DELETE FROM Tracket_Master_TrustSafetyStrike WHERE TutorID = 1;
DELETE FROM Tracket_Master_CourseReviewQueue WHERE TutorID = 1;

INSERT INTO Tracket_Master_TrustSafetyReport (TutorID, ReportedAt, ReportedBy, TargetType, TargetTitle, Reason, Details, Status, Outcome)
VALUES
(1, '2026-05-03', 'Anonymous student', 'review', 'Review on React.js Pro', 'Fake / spam review', 'Suspicious 1-star review from a fresh account with no enrollment record.', 'reviewing', NULL),
(1, '2026-04-18', 'You', 'message', 'DM from "GetRichFast"', 'Spam / off-platform offer', 'User tried to sell crypto course outside the platform.', 'resolved', 'User suspended. Their messages to you removed.'),
(1, '2026-03-22', 'Anonymous student', 'course', 'System Design Foundations', 'Outdated content', 'Section 4 references deprecated API.', 'resolved', 'You updated Section 4 on 2026-03-28. Report dismissed.');

INSERT INTO Tracket_Master_TrustSafetyStrike (TutorID, IssuedAt, Policy, Severity, Description, ExpiresAt, Appealable)
VALUES
(1, '2026-02-15', 'Off-platform solicitation', 'minor', 'Lesson 12 in TypeScript Deep Dive contained a Discord invite. Discord links must go through the platform integration.', '2026-08-15', 1);

INSERT INTO Tracket_Master_CourseReviewQueue (TutorID, CourseTitle, SubmittedAt, Status, Reviewer, EstimatedDecisionAt, Notes)
VALUES
(1, 'Advanced TypeScript Patterns', '2026-05-08', 'pending', NULL, '2026-05-22', NULL),
(1, 'Next.js Server Components Masterclass', '2026-05-02', 'changes-requested', 'Curriculum team', '2026-05-15', 'Lessons 8 and 14 need updated captions. Quiz #3 has two correct options marked.'),
(1, 'TypeScript Deep Dive', '2026-01-20', 'approved', 'Curriculum team', '2026-01-23', NULL);
GO

-- Stored Procedure: Get Trust & Safety details
CREATE OR ALTER PROCEDURE USP_TrustSafety_GetByTutorId
    @TutorID INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Dynamic Account Health calculations
    DECLARE @ActiveStrikes INT, @UnresolvedReports INT, @Score INT;
    
    SELECT @ActiveStrikes = COUNT(*) FROM Tracket_Master_TrustSafetyStrike 
    WHERE TutorID = @TutorID AND IsDeleted = 0 AND ExpiresAt > GETDATE();
    
    SELECT @UnresolvedReports = COUNT(*) FROM Tracket_Master_TrustSafetyReport 
    WHERE TutorID = @TutorID AND IsDeleted = 0 AND Status IN ('open', 'reviewing');

    -- Mathematical Score: starts at 100, drops by 20 per active strike, 5 per unresolved report
    SET @Score = 100 - (@ActiveStrikes * 20) - (@UnresolvedReports * 5);
    IF @Score < 0 SET @Score = 0;

    DECLARE @HealthStatus NVARCHAR(20);
    SET @HealthStatus = CASE 
        WHEN @Score >= 90 THEN 'excellent'
        WHEN @Score >= 75 THEN 'good'
        WHEN @Score >= 50 THEN 'warning'
        ELSE 'restricted'
    END;

    DECLARE @JsonResult NVARCHAR(MAX);

    SET @JsonResult = (
        SELECT 
            @Score AS healthScore,
            @HealthStatus AS healthStatus,
            
            -- Reports
            JSON_QUERY((
                SELECT 
                    'rp' + CAST(ReportID AS NVARCHAR(20)) AS id,
                    CONVERT(VARCHAR(10), ReportedAt, 120) AS reportedAt,
                    ReportedBy AS reportedBy,
                    TargetType AS targetType,
                    TargetTitle AS targetTitle,
                    Reason AS reason,
                    Details AS details,
                    Status AS status,
                    Outcome AS outcome
                FROM Tracket_Master_TrustSafetyReport
                WHERE TutorID = @TutorID AND IsDeleted = 0
                ORDER BY ReportedAt DESC
                FOR JSON PATH
            )) AS reports,
            
            -- Strikes
            JSON_QUERY((
                SELECT 
                    'st' + CAST(StrikeID AS NVARCHAR(20)) AS id,
                    CONVERT(VARCHAR(10), IssuedAt, 120) AS issuedAt,
                    Policy AS policy,
                    Severity AS severity,
                    Description AS description,
                    CONVERT(VARCHAR(10), ExpiresAt, 120) AS expiresAt,
                    Appealable AS appealable,
                    IsAppealed AS isAppealed
                FROM Tracket_Master_TrustSafetyStrike
                WHERE TutorID = @TutorID AND IsDeleted = 0
                ORDER BY IssuedAt DESC
                FOR JSON PATH
            )) AS strikes,
            
            -- Course Reviews
            JSON_QUERY((
                SELECT 
                    'rv' + CAST(QueueID AS NVARCHAR(20)) AS id,
                    CourseTitle AS courseTitle,
                    CONVERT(VARCHAR(10), SubmittedAt, 120) AS submittedAt,
                    Status AS status,
                    Reviewer AS reviewer,
                    CONVERT(VARCHAR(10), EstimatedDecisionAt, 120) AS estimatedDecisionAt,
                    Notes AS notes
                FROM Tracket_Master_CourseReviewQueue
                WHERE TutorID = @TutorID AND IsDeleted = 0
                ORDER BY SubmittedAt DESC
                FOR JSON PATH
            )) AS reviews
        FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
    );

    IF @JsonResult IS NULL
    BEGIN
        SELECT 200 AS StatusCode, 'Success' AS Message, JSON_QUERY('{}') AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
    ELSE
    BEGIN
        SELECT 200 AS StatusCode, 'Success' AS Message, JSON_QUERY(@JsonResult) AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
    END
END
GO

-- Stored Procedure: Submit appeal
CREATE OR ALTER PROCEDURE USP_TrustSafety_AppealStrike
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @StrikeID INT, @TutorID INT, @AppealReason NVARCHAR(MAX);

    SELECT 
        @StrikeID = CAST(SUBSTRING(COALESCE(JSON_VALUE(@JsonData, '$.strikeId'), JSON_VALUE(@JsonData, '$.StrikeID')), 3, 10) AS INT),
        @TutorID = COALESCE(JSON_VALUE(@JsonData, '$.tutorId'), JSON_VALUE(@JsonData, '$.TutorID')),
        @AppealReason = COALESCE(JSON_VALUE(@JsonData, '$.appealReason'), JSON_VALUE(@JsonData, '$.AppealReason'));

    UPDATE Tracket_Master_TrustSafetyStrike
    SET IsAppealed = 1,
        AppealReason = @AppealReason,
        Appealable = 0 -- Disable further appeals once filed
    WHERE StrikeID = @StrikeID AND TutorID = @TutorID;

    SELECT 200 AS StatusCode, 'Appeal submitted successfully' AS Message, @StrikeID AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
END
GO

-- Stored Procedure: Report issue
CREATE OR ALTER PROCEDURE USP_TrustSafety_ReportIssue
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @TutorID INT, @IssueType NVARCHAR(20), @Target NVARCHAR(200), @Details NVARCHAR(MAX);

    SELECT 
        @TutorID = COALESCE(JSON_VALUE(@JsonData, '$.tutorId'), JSON_VALUE(@JsonData, '$.TutorID')),
        @IssueType = COALESCE(JSON_VALUE(@JsonData, '$.issueType'), JSON_VALUE(@JsonData, '$.IssueType')),
        @Target = COALESCE(JSON_VALUE(@JsonData, '$.target'), JSON_VALUE(@JsonData, '$.Target')),
        @Details = COALESCE(JSON_VALUE(@JsonData, '$.details'), JSON_VALUE(@JsonData, '$.Details'));

    INSERT INTO Tracket_Master_TrustSafetyReport (TutorID, ReportedBy, TargetType, TargetTitle, Reason, Details, Status)
    VALUES (
        @TutorID,
        'You',
        CASE WHEN @IssueType = 'content' THEN 'course' ELSE 'message' END,
        @Target,
        @IssueType,
        @Details,
        'open'
    );

    DECLARE @ReportID INT = SCOPE_IDENTITY();

    SELECT 200 AS StatusCode, 'Report submitted successfully' AS Message, @ReportID AS Data FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;
END
GO
