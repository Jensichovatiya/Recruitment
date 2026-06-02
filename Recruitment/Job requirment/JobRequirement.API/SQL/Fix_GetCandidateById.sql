CREATE OR ALTER PROCEDURE [dbo].[USP_GetCandidateById]
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;

    -- Dynamic matching and syncing based on Email
    DECLARE @CandidateEmail NVARCHAR(200);
    DECLARE @LocalCandidateId INT;

    SELECT TOP 1 
        @CandidateEmail = Email,
        @LocalCandidateId = CandidateId
    FROM Tracket_Master_Candidate
    WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id)
      AND ISNULL(IsDeleted, 0) = 0;

    IF @CandidateEmail IS NOT NULL
    BEGIN
        -- Sync Rating based on TutorDB attempts
        UPDATE c
        SET c.Rating = COALESCE((
            SELECT AVG(a.Score) 
            FROM TutorDB.dbo.Tracket_Candidate_MockTest_Attempts a
            JOIN TutorDB.dbo.Tracket_Master_Candidate tc ON a.CandidateID = tc.CandidateId
            WHERE tc.Email = @CandidateEmail
        ), c.Rating)
        FROM Tracket_Master_Candidate c
        WHERE c.CandidateId = @LocalCandidateId;

        -- Sync experience details if TutorDB has entries and Job Recruitment lacks them
        IF NOT EXISTS (SELECT 1 FROM Tracket_Master_CandidateExperience_Details WHERE CandidateId = @LocalCandidateId)
        BEGIN
            INSERT INTO Tracket_Master_CandidateExperience_Details (
                CandidateId, JobTitle, Company, FromDate, ToDate, IsCurrent, Description, CreatedDate, CreatedBy, UpdatedDate, UpdatedBy, CreatedFrom, UpdatedFrom
            )
            SELECT 
                @LocalCandidateId,
                te.Role,
                te.Company,
                TRY_CONVERT(DATE, te.FromDate),
                TRY_CONVERT(DATE, te.ToDate),
                te.IsCurrent,
                te.Description,
                GETDATE(),
                'Sync',
                GETDATE(),
                'Sync',
                'Sync',
                'TutorSync'
            FROM TutorDB.dbo.Tracket_Master_CandidateExperience te
            JOIN TutorDB.dbo.Tracket_Master_Candidate tc ON te.CandidateId = tc.CandidateId
            WHERE tc.Email = @CandidateEmail;
        END

        -- Sync education details if TutorDB has entries and Job Recruitment lacks them
        IF NOT EXISTS (SELECT 1 FROM Tracket_Master_CandidateEducation_Details WHERE CandidateId = @LocalCandidateId)
        BEGIN
            INSERT INTO Tracket_Master_CandidateEducation_Details (
                CandidateId, InstitutionName, Degree, FieldOfStudy, StartDate, EndDate, IsCurrentlyStudying, Grade, CreatedDate, CreatedBy, UpdatedDate, UpdatedBy, CreatedFrom, UpdatedFrom
            )
            SELECT 
                @LocalCandidateId,
                tEd.School,
                tEd.Degree,
                tEd.Field,
                TRY_CONVERT(DATE, tEd.FromDate + '-01-01'),
                TRY_CONVERT(DATE, tEd.ToDate + '-01-01'),
                tEd.IsCurrent,
                tEd.Grade,
                GETDATE(),
                'Sync',
                GETDATE(),
                'Sync',
                'Sync',
                'TutorSync'
            FROM TutorDB.dbo.Tracket_Master_CandidateEducation tEd
            JOIN TutorDB.dbo.Tracket_Master_Candidate tc ON tEd.CandidateId = tc.CandidateId
            WHERE tc.Email = @CandidateEmail;
        END
    END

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

    -- Table 0: Status Info
    SELECT 
        200 AS ResultStatus, 
        'Success' AS ResultMessage;

    -- Table 1: Basic Info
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
        ISNULL((SELECT TOP 1 Rating FROM Tracket_Candidate_Pipeline_History WHERE CandidateId = c.CandidateId ORDER BY CreatedDate DESC), 0) AS rating,
        c.CreatedDate AS appliedDate
    FROM Tracket_Master_Candidate c
    WHERE (CAST(c.CandidateId AS NVARCHAR(100)) = @Id OR CAST(c.Guid AS NVARCHAR(100)) = @Id)
      AND ISNULL(c.IsDeleted, 0) = 0;

    -- Table 2: About Info
    SELECT Notes AS aboutInfo FROM Tracket_Master_Candidate WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- Table 3: Skills
    SELECT TRIM(value) AS skill FROM Tracket_Master_Candidate CROSS APPLY STRING_SPLIT(Skills, ',')
    WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id) AND Skills IS NOT NULL AND TRIM(value) <> '';

    -- Table 4: Hiring Pipeline History
    SELECT 
        h.StageId,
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
    WHERE h.CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id)
    ORDER BY h.CreatedDate DESC;

    -- Table 5: Interviews
    SELECT 
        i.*,
        (SELECT TOP 1 FirstName + ' ' + LastName FROM Tracket_Master_Employees WHERE EmployeeId = i.CreatedBy) AS interviewerName,
        i.Title AS interviewSchedule,
        i.Location AS location,
        CAST(0 AS BIT) AS isFeedbackSubmitted
    FROM Tracket_Master_Interview i
    WHERE i.CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id)
      AND ISNULL(i.IsDeleted, 0) = 0;

    -- Table 6: Experience Details
    SELECT * FROM Tracket_Master_CandidateExperience_Details 
    WHERE CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id)
      AND ISNULL(IsDeleted, 0) = 0
    ORDER BY FromDate DESC;

    -- Table 7: Education Details
    SELECT * FROM Tracket_Master_CandidateEducation_Details 
    WHERE CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id)
      AND ISNULL(IsDeleted, 0) = 0
    ORDER BY StartDate DESC;

    -- Table 8: Stage Notes (including verified certificates from TutorDB for matched email)
    SELECT 
        NoteId, CandidateId, StageId, NoteText, CreatedBy, CreatedDate
    FROM (
        SELECT 
            NoteId, CandidateId, StageId, NoteText, CreatedBy, CreatedDate
        FROM Tracket_Master_CandidateStageNotes
        WHERE CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id)
        
        UNION ALL
        
        -- Append dynamically verified certificates from TutorDB as System Notes
        SELECT 
            ROW_NUMBER() OVER (ORDER BY cert.CertificateId) + 1000000 AS NoteId,
            @LocalCandidateId AS CandidateId,
            1 AS StageId,
            N'VERIFIED CERTIFICATE: ' + cert.CertificateName + N' (No: ' + cert.CertificateNumber + N') scored ' + CAST(cert.Score AS NVARCHAR(10)) + N'%' AS NoteText,
            N'TutorSystem' AS CreatedBy,
            cert.CreatedDate
        FROM TutorDB.dbo.Tracket_Master_Certificates cert
        JOIN TutorDB.dbo.Tracket_Master_Candidate tc ON cert.CertificateID = tc.CandidateId
        WHERE tc.Email = @CandidateEmail
    ) CombinedNotes
    ORDER BY CreatedDate DESC;
END
