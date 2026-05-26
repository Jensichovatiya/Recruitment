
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
        0 AS TotalExperienceYears,
        ISNULL(c.LinkedIn, '') AS LinkedIn,
        ISNULL(c.PortfolioUrl, '') AS PortfolioUrl,
        ISNULL(c.ResumeUrl, '') AS ResumeUrl,
        ISNULL(c.Notes, '') AS Notes,
        ISNULL(c.JobId, 0) AS JobId,
        0 AS AppliedJobId,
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
        0 AS CandidateRating,
        '' AS TotalExperience,
        '' AS Education,
        '' AS CurrentStage,
        ISNULL(LEFT(c.FirstName, 1) + LEFT(c.LastName, 1), '') AS HeadInitials,
        '' AS LocationName
    FROM Tracket_Master_Candidate c
    WHERE (CAST(c.CandidateId AS NVARCHAR(100)) = @Id OR CAST(c.Guid AS NVARCHAR(100)) = @Id);

    -- Table 2: About Info
    SELECT ISNULL(Notes, '') AS aboutInfo FROM Tracket_Master_Candidate 
    WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- Table 3: Skill Set
    SELECT '' AS skill WHERE 1=0;

    -- Table 4: Hiring Pipeline History
    SELECT 
        '' AS StageName,
        '' AS ProcessedBy,
        '' AS Feedback,
        0 AS StatusRating,
        GETDATE() AS Timestamp
    WHERE 1=0;

    -- Table 5: Interviews
    SELECT 
        '' AS InterviewerName,
        '' AS InterviewSchedule,
        '' AS Location,
        0 AS IsFeedbackSubmitted
    WHERE 1=0;

    -- Table 6: Experience Details
    SELECT 
        ExperienceId,
        ISNULL(JobTitle, '') AS JobTitle,
        ISNULL(Company, '') AS Company,
        FromDate,
        ToDate,
        ISNULL(IsCurrent, 0) AS IsCurrent,
        ISNULL(Description, '') AS Description
    FROM Tracket_Master_CandidateExperience_Details
    WHERE CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id));

    -- Table 7: Education Details
    SELECT 
        EducationId,
        ISNULL(InstitutionName, '') AS InstitutionName,
        ISNULL(Degree, '') AS Degree,
        ISNULL(FieldOfStudy, '') AS FieldOfStudy,
        StartDate,
        EndDate,
        ISNULL(IsCurrentlyStudying, 0) AS IsCurrentlyStudying,
        ISNULL(Grade, '') AS Grade
    FROM Tracket_Master_CandidateEducation_Details
    WHERE CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id));

END
GO
