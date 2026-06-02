CREATE OR ALTER PROCEDURE [dbo].[USP_GetCandidateById]
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;

    -- Check if candidate exists
    IF NOT EXISTS (
        SELECT 1 FROM Tracket_Master_Candidate 
        WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id)
          AND ISNULL(IsDeleted, 0) = 0
    )
    BEGIN
        SELECT 404 AS ResultStatus, 'Candidate not found' AS ResultMessage;
        RETURN;
    END

    -- Result Set 1: Status
    SELECT 
        200 AS ResultStatus, 
        'Success' AS ResultMessage;

    -- Result Set 2: Basic Information + Professional Details
    SELECT 
        c.*,
        CAST(c.Guid AS NVARCHAR(36)) AS id,
        ISNULL(c.FirstName, '') + ' ' + ISNULL(c.LastName, '') AS fullName,
        UPPER(ISNULL(LEFT(c.FirstName, 1), '') + ISNULL(LEFT(c.LastName, 1), '')) AS headInitials,
        UPPER(ISNULL(LEFT(c.FirstName, 1), '') + ISNULL(LEFT(c.LastName, 1), '')) AS initials,
        ISNULL(c.City, '') + CASE WHEN c.City IS NOT NULL AND c.State IS NOT NULL THEN ', ' ELSE '' END + ISNULL(c.State, '') AS locationName,
        ISNULL(c.City, '') + CASE WHEN c.City IS NOT NULL AND c.Country IS NOT NULL THEN ', ' ELSE '' END + ISNULL(c.Country, '') AS origin,
        (SELECT TOP 1 Name FROM Tracket_Master_GeneralMaster WHERE Id = c.SourceId) AS source,
        c.PortfolioUrl AS website,
        c.LinkedIn AS linkedinUrl,
        (SELECT TOP 1 JobTitle FROM Tracket_Master_CandidateExperience_Details WHERE CandidateId = c.CandidateId ORDER BY ExperienceId DESC) AS currentJobTitle,
        (SELECT TOP 1 Degree FROM Tracket_Master_CandidateEducation_Details WHERE CandidateId = c.CandidateId ORDER BY EducationId DESC) AS highestQualification,
        c.TotalExperience AS totalExperienceYears,
        c.TotalExperience AS totalExperience,
        c.Notes AS aboutInfo,
        (SELECT TOP 1 s.StageName FROM Tracket_Master_stage s WHERE s.StageId = c.CurrentStageId) AS currentStage,
        ISNULL((SELECT TOP 1 Rating FROM Tracket_Candidate_Pipeline_History WHERE CandidateId = c.CandidateId ORDER BY CreatedDate DESC), 0) AS rating
    FROM Tracket_Master_Candidate c
    WHERE (CAST(c.CandidateId AS NVARCHAR(100)) = @Id OR CAST(c.Guid AS NVARCHAR(100)) = @Id)
      AND ISNULL(c.IsDeleted, 0) = 0;

    -- Result Set 3: About Info
    SELECT 
        Notes AS aboutInfo
    FROM Tracket_Master_Candidate
    WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- Result Set 4: Skill Set (Multiple Rows)
    SELECT 
        TRIM(value) AS skill
    FROM Tracket_Master_Candidate
    CROSS APPLY STRING_SPLIT(Skills, ',')
    WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id)
      AND Skills IS NOT NULL AND TRIM(value) <> '';

    -- Result Set 5: Hiring Pipeline History (FROM HISTORY TABLE)
    SELECT 
        s.StageName AS stageName,
        'Processed' AS status,
        h.Rating AS statusRating,
        h.Notes AS feedback,
        ISNULL(e.FirstName + ' ' + e.LastName, h.ProcessedBy) AS processedBy,
        h.CreatedDate AS timestamp,
        CAST(0 AS BIT) AS IsCurrent
    FROM Tracket_Candidate_Pipeline_History h
    JOIN Tracket_Master_stage s ON h.StageId = s.StageId
    LEFT JOIN Tracket_Master_Employees e ON (CAST(e.EmployeeId AS NVARCHAR(100)) = h.ProcessedBy OR e.FirstName = h.ProcessedBy)
    WHERE (CAST(h.CandidateId AS NVARCHAR(100)) = (SELECT CAST(CandidateId AS NVARCHAR(100)) FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id))
    ORDER BY h.CreatedDate DESC;

    -- Result Set 6: Interviews
    SELECT 
        (SELECT TOP 1 FirstName + ' ' + LastName FROM Tracket_Master_Employees WHERE EmployeeId = i.CreatedBy) AS interviewerName,
        i.Title AS interviewSchedule,
        i.InterviewDate,
        i.StartTime,
        i.EndTime,
        i.Location AS location,
        'Scheduled' AS status,
        i.Description AS feedback,
        CAST(0 AS BIT) AS isFeedbackSubmitted
    FROM Tracket_Master_Interview i
    WHERE (CAST(i.CandidateId AS NVARCHAR(100)) = (SELECT CAST(CandidateId AS NVARCHAR(100)) FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id))
      AND ISNULL(i.IsDeleted, 0) = 0;

    -- Result Set 7: Experience Details
    SELECT 
        ExperienceId, JobTitle, Company, FromDate, ToDate, IsCurrent, Description
    FROM Tracket_Master_CandidateExperience_Details
    WHERE (CAST(CandidateId AS NVARCHAR(100)) = (SELECT CAST(CandidateId AS NVARCHAR(100)) FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id))
      AND ISNULL(IsDeleted, 0) = 0
    ORDER BY FromDate DESC;

    -- Result Set 8: Education Details
    SELECT 
        EducationId, InstitutionName, Degree, FieldOfStudy, StartDate, EndDate, IsCurrentlyStudying, Grade
    FROM Tracket_Master_CandidateEducation_Details
    WHERE (CAST(CandidateId AS NVARCHAR(100)) = (SELECT CAST(CandidateId AS NVARCHAR(100)) FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id))
      AND ISNULL(IsDeleted, 0) = 0
    ORDER BY StartDate DESC;

END
GO
