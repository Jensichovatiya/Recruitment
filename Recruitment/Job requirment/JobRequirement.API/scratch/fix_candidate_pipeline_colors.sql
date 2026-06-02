
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetCandidateById]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetCandidateById]
GO

CREATE PROCEDURE [dbo].[USP_GetCandidateById]
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;

    -- Table 0: Status Info
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Basic Information + Professional Details
    SELECT 
        ISNULL(CAST(c.Guid AS NVARCHAR(100)), '') AS Guid,
        c.CandidateId,
        ISNULL(c.FirstName, '') AS FirstName,
        ISNULL(c.LastName, '') AS LastName,
        ISNULL(c.Email, '') AS Email,
        ISNULL(c.Phone, '') AS Phone,
        ISNULL(c.Gender, '') AS Gender,
        0 AS GenderId,
        c.DateOfBirth,
        ISNULL(c.Address, '') AS Address,
        ISNULL(c.City, '') AS City,
        ISNULL(c.State, '') AS State,
        ISNULL(c.ZipCode, '') AS ZipCode,
        ISNULL(c.Country, '') AS Country,
        ISNULL(c.ExpectedSalary, 0) AS ExpectedSalary,
        ISNULL(c.CurrentSalary, 0) AS CurrentSalary,
        0 AS NoticePeriod,
        0 AS NoticePeriodId,
        ISNULL(c.TotalExperienceYears, 0) AS TotalExperienceYears,
        ISNULL(c.LinkedIn, '') AS LinkedIn,
        ISNULL(c.PortfolioUrl, '') AS PortfolioUrl,
        ISNULL(c.ResumeUrl, '') AS ResumeUrl,
        ISNULL(c.Notes, '') AS Notes,
        ISNULL(c.JobId, 0) AS JobId,
        ISNULL(c.AppliedJobId, 0) AS AppliedJobId,
        ISNULL(c.ReferredBy, '') AS ReferredBy,
        0 AS SourceId,
        ISNULL(c.AgencyName, '') AS AgencyName,
        '' AS SkillsString,
        ISNULL(c.Tags, '') AS Tags,
        ISNULL(c.IsDeleted, 0) AS IsDeleted,
        ISNULL(c.CreatedBy, '') AS CreatedBy,
        c.CreatedDate,
        ISNULL(c.UpdatedBy, '') AS UpdatedBy,
        c.UpdatedDate,
        ISNULL(c.CreatedFrom, '') AS CreatedFrom,
        ISNULL(c.UpdatedFrom, '') AS UpdatedFrom,
        ISNULL(c.FirstName + ' ' + c.LastName, '') AS FullName,
        ISNULL(LEFT(c.FirstName, 1) + LEFT(c.LastName, 1), '') AS Initials,
        ISNULL(c.Phone, '') AS PhoneNumber,
        ISNULL(c.LinkedIn, '') AS LinkedInUrl,
        ISNULL(c.Rating, 0) AS Rating,
        ISNULL(c.Rating, 0) AS Score,
        CAST(ISNULL(c.TotalExperienceYears, 0) AS NVARCHAR(10)) AS TotalExperience,
        '' AS Education,
        -- Correctly map the stage name for the frontend
        CASE 
            WHEN s.StageName LIKE '%Technical%' THEN 'technical round'
            ELSE ISNULL(s.StageName, 'Applied') 
        END AS CurrentStage,
        ISNULL(LEFT(c.FirstName, 1) + LEFT(c.LastName, 1), '') AS HeadInitials,
        '' AS LocationName
    FROM Tracket_Master_Candidate c
    LEFT JOIN Tracket_Master_stage s ON c.CurrentStageId = s.StageId
    WHERE (CAST(c.CandidateId AS NVARCHAR(100)) = @Id OR CAST(c.Guid AS NVARCHAR(100)) = @Id);

    -- Table 2: About Info
    SELECT ISNULL(Notes, '') AS aboutInfo FROM Tracket_Master_Candidate 
    WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- Table 3: Skill Set
    SELECT '' AS skill WHERE 1=0;

    -- Table 4: Hiring Pipeline History
    SELECT 
        ISNULL(StageName, '') AS StageName,
        ISNULL(ProcessedBy, 'Admin') AS ProcessedBy,
        ISNULL(Feedback, '') AS Feedback,
        ISNULL(StatusRating, 0) AS StatusRating,
        Timestamp
    FROM Tracket_Master_Onboarding
    WHERE CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id));

    -- Table 5: Interviews
    SELECT 
        ISNULL(InterviewerName, '') AS InterviewerName,
        ISNULL(CAST(StartTime AS NVARCHAR(50)), '') AS InterviewSchedule,
        ISNULL(Location, '') AS Location,
        ISNULL(IsFeedbackSubmitted, 0) AS IsFeedbackSubmitted
    FROM Tracket_Master_Interview
    WHERE CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id));

    -- Table 6: Experience Details
    SELECT * FROM Tracket_Master_CandidateExperience_Details
    WHERE CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id));

    -- Table 7: Education Details
    SELECT * FROM Tracket_Master_CandidateEducation_Details
    WHERE CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id));

END
GO

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[USP_GetAllCandidates]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[USP_GetAllCandidates]
GO

CREATE PROCEDURE [dbo].[USP_GetAllCandidates]
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Total INT = (SELECT COUNT(*) FROM Tracket_Master_Candidate WHERE ISNULL(IsDeleted, 0) = 0);

    -- Table 0: Status & Total
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage, @Total AS TotalRecords;

    -- Table 1: Data
    SELECT 
        c.*,
        ISNULL(CAST(c.Guid AS NVARCHAR(100)), '') AS id,
        ISNULL(c.FirstName + ' ' + c.LastName, '') AS FullName,
        ISNULL(LEFT(c.FirstName, 1) + LEFT(c.LastName, 1), '') AS Initials,
        ISNULL(c.Phone, '') AS PhoneNumber,
        ISNULL(c.LinkedIn, '') AS LinkedInUrl,
        ISNULL(c.FirstName, '') AS FirstName,
        ISNULL(c.LastName, '') AS LastName,
        ISNULL(c.Email, '') AS Email,
        ISNULL(c.Phone, '') AS Phone,
        ISNULL(c.Gender, '') AS Gender,
        ISNULL(c.Address, '') AS Address,
        ISNULL(c.City, '') AS City,
        ISNULL(c.State, '') AS State,
        ISNULL(c.ZipCode, '') AS ZipCode,
        ISNULL(c.Country, '') AS Country,
        ISNULL(c.ResumeUrl, '') AS ResumeUrl,
        ISNULL(c.Rating, 0) AS Rating,
        CASE 
            WHEN s.StageName LIKE '%Technical%' THEN 'technical round'
            ELSE ISNULL(s.StageName, 'Applied') 
        END AS CurrentStage
    FROM Tracket_Master_Candidate c
    LEFT JOIN Tracket_Master_stage s ON c.CurrentStageId = s.StageId
    WHERE ISNULL(c.IsDeleted, 0) = 0
    ORDER BY c.CreatedDate DESC;
END
GO
