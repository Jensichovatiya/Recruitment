ALTER PROCEDURE [dbo].[USP_GetCandidateById]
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

    -- 1. Basic Info
    SELECT 
        c.CandidateId,
        c.FirstName,
        c.LastName,
        c.Email,
        c.Phone,
        c.LinkedIn AS linkedInUrl,
        c.PortfolioUrl,
        c.ResumeUrl,
        c.ExpectedSalary,
        c.CurrentSalary,
        c.TotalExperience,
        c.CreatedDate AS appliedDate,
        ISNULL(LEFT(c.FirstName, 1) + LEFT(c.LastName, 1), '') AS initials,
        ISNULL(c.Rating, 0) AS rating,
        CAST(c.Guid AS NVARCHAR(36)) AS id,
        ISNULL(c.FirstName, '') + ' ' + ISNULL(c.LastName, '') AS fullName,
        (SELECT TOP 1 Name FROM Tracket_Master_GeneralMaster WHERE Id = c.SourceId) AS source,
        (SELECT TOP 1 StageName FROM Tracket_Master_stage WHERE StageId = c.CurrentStageId) AS currentStage
    FROM Tracket_Master_Candidate c
    WHERE (CAST(c.CandidateId AS NVARCHAR(100)) = @Id OR CAST(c.Guid AS NVARCHAR(100)) = @Id)
      AND ISNULL(c.IsDeleted, 0) = 0;

    -- 2. About Info
    SELECT Notes AS aboutInfo FROM Tracket_Master_Candidate WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- 3. Skills
    SELECT TRIM(value) AS skill FROM Tracket_Master_Candidate CROSS APPLY STRING_SPLIT(Skills, ',')
    WHERE (CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id) AND Skills IS NOT NULL;

    -- 4. Pipeline History
    SELECT s.StageName AS stageName, h.Rating AS statusRating, h.Notes AS feedback, h.ProcessedBy, h.CreatedDate AS timestamp, h.StageId
    FROM Tracket_Candidate_Pipeline_History h JOIN Tracket_Master_stage s ON h.StageId = s.StageId
    WHERE h.CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id)
    ORDER BY h.CreatedDate DESC;

    -- 5. Interviews
    SELECT i.* FROM Tracket_Master_Interview i WHERE i.CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- 6. Experience Details
    SELECT * FROM Tracket_Master_CandidateExperience_Details WHERE CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- 7. Education Details
    SELECT * FROM Tracket_Master_CandidateEducation_Details WHERE CandidateId = (SELECT TOP 1 CandidateId FROM Tracket_Master_Candidate WHERE CAST(CandidateId AS NVARCHAR(100)) = @Id OR CAST(Guid AS NVARCHAR(100)) = @Id);

    -- 8. Stage Notes (including verified certificates from TutorDB for matched email)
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
        JOIN TutorDB.dbo.Tracket_Master_Candidate tc ON cert.CandidateID = tc.CandidateId
        WHERE tc.Email = @CandidateEmail
    ) CombinedNotes
    ORDER BY CreatedDate DESC;
END
