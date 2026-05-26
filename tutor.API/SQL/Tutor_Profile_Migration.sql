-- =============================================
-- Tutor Profile Columns Migration
-- =============================================

-- Add columns to Tracket_Master_TutorApplication if they do not exist
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'Handle')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD Handle NVARCHAR(100) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'AvatarUrl')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD AvatarUrl NVARCHAR(MAX) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'Headline')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD Headline NVARCHAR(500) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'Bio')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD Bio NVARCHAR(MAX) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'Location')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD Location NVARCHAR(200) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'Timezone')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD Timezone NVARCHAR(100) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'PrimaryLanguage')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD PrimaryLanguage NVARCHAR(100) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'SpokenLanguages')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD SpokenLanguages NVARCHAR(500) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'Expertise')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD Expertise NVARCHAR(500) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'Website')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD Website NVARCHAR(500) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'GitHub')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD GitHub NVARCHAR(200) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'Twitter')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD Twitter NVARCHAR(200) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'EmailVerified')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD EmailVerified BIT NOT NULL DEFAULT 1;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'Phone')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD Phone NVARCHAR(50) NULL;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'PhoneVerified')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD PhoneVerified BIT NOT NULL DEFAULT 1;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'IdentityVerified')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD IdentityVerified BIT NOT NULL DEFAULT 0;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'ExpertVerified')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD ExpertVerified BIT NOT NULL DEFAULT 1;
END

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('Tracket_Master_TutorApplication') AND name = 'Visibility')
BEGIN
    ALTER TABLE Tracket_Master_TutorApplication ADD Visibility NVARCHAR(20) NOT NULL DEFAULT 'public';
END
GO

-- =============================================
-- 2. Stored Procedures Update
-- =============================================

CREATE OR ALTER PROCEDURE USP_TutorApplication_Upsert
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @TutorID INT;
        DECLARE @Guid UNIQUEIDENTIFIER;
        
        SELECT 
            @TutorID = TutorID,
            @Guid = Guid
        FROM OPENJSON(@JsonData)
        WITH (
            TutorID INT,
            Guid UNIQUEIDENTIFIER
        );

        IF (ISNULL(@TutorID, 0) > 0) OR (@Guid IS NOT NULL AND @Guid <> '00000000-0000-0000-0000-000000000000')
        BEGIN
            -- Update
            UPDATE t
            SET 
                t.FullName = ISNULL(j.FullName, t.FullName),
                t.Email = ISNULL(j.Email, t.Email),
                t.LinkedInURL = ISNULL(j.LinkedInURL, t.LinkedInURL),
                t.WhyTeach = ISNULL(j.WhyTeach, t.WhyTeach),
                t.PrimaryExpertise = ISNULL(j.PrimaryExpertise, t.PrimaryExpertise),
                t.YearsExperience = ISNULL(j.YearsExperience, t.YearsExperience),
                t.NotableClients = ISNULL(j.NotableClients, t.NotableClients),
                t.TeachingHistory = ISNULL(j.TeachingHistory, t.TeachingHistory),
                t.CourseTitle = ISNULL(j.CourseTitle, t.CourseTitle),
                t.ShortDescription = ISNULL(j.ShortDescription, t.ShortDescription),
                t.CourseOutline = ISNULL(j.CourseOutline, t.CourseOutline),
                t.SampleVideoURL = ISNULL(j.SampleVideoURL, t.SampleVideoURL),
                t.CountryOfResidence = ISNULL(j.CountryOfResidence, t.CountryOfResidence),
                t.TaxID = ISNULL(j.TaxID, t.TaxID),
                t.PayoutMethod = ISNULL(j.PayoutMethod, t.PayoutMethod),
                
                -- Profile details
                t.Handle = ISNULL(j.Handle, t.Handle),
                t.AvatarUrl = ISNULL(j.AvatarUrl, t.AvatarUrl),
                t.Headline = ISNULL(j.Headline, t.Headline),
                t.Bio = ISNULL(j.Bio, t.Bio),
                t.Location = ISNULL(j.Location, t.Location),
                t.Timezone = ISNULL(j.Timezone, t.Timezone),
                t.PrimaryLanguage = ISNULL(j.PrimaryLanguage, t.PrimaryLanguage),
                t.SpokenLanguages = ISNULL(j.SpokenLanguages, t.SpokenLanguages),
                t.Expertise = ISNULL(j.Expertise, t.Expertise),
                t.Website = ISNULL(j.Website, t.Website),
                t.GitHub = ISNULL(j.GitHub, t.GitHub),
                t.Twitter = ISNULL(j.Twitter, t.Twitter),
                t.EmailVerified = ISNULL(j.EmailVerified, t.EmailVerified),
                t.Phone = ISNULL(j.Phone, t.Phone),
                t.PhoneVerified = ISNULL(j.PhoneVerified, t.PhoneVerified),
                t.IdentityVerified = ISNULL(j.IdentityVerified, t.IdentityVerified),
                t.ExpertVerified = ISNULL(j.ExpertVerified, t.ExpertVerified),
                t.Visibility = ISNULL(j.Visibility, t.Visibility),

                t.UpdatedBy = ISNULL(j.UpdatedBy, j.CreatedBy),
                t.UpdatedDate = GETDATE(),
                t.SourceFrom = ISNULL(j.SourceFrom, t.SourceFrom)
            FROM Tracket_Master_TutorApplication t
            CROSS JOIN OPENJSON(@JsonData)
            WITH (
                FullName NVARCHAR(200),
                Email NVARCHAR(200),
                LinkedInURL NVARCHAR(500),
                WhyTeach NVARCHAR(MAX),
                PrimaryExpertise NVARCHAR(200),
                YearsExperience INT,
                NotableClients NVARCHAR(MAX),
                TeachingHistory NVARCHAR(MAX),
                CourseTitle NVARCHAR(200),
                ShortDescription NVARCHAR(500),
                CourseOutline NVARCHAR(MAX),
                SampleVideoURL NVARCHAR(500),
                CountryOfResidence NVARCHAR(100),
                TaxID NVARCHAR(100),
                PayoutMethod NVARCHAR(100),
                
                -- Profile details
                Handle NVARCHAR(100),
                AvatarUrl NVARCHAR(MAX),
                Headline NVARCHAR(500),
                Bio NVARCHAR(MAX),
                Location NVARCHAR(200),
                Timezone NVARCHAR(100),
                PrimaryLanguage NVARCHAR(100),
                SpokenLanguages NVARCHAR(500),
                Expertise NVARCHAR(500),
                Website NVARCHAR(500),
                GitHub NVARCHAR(200),
                Twitter NVARCHAR(200),
                EmailVerified BIT,
                Phone NVARCHAR(50),
                PhoneVerified BIT,
                IdentityVerified BIT,
                ExpertVerified BIT,
                Visibility NVARCHAR(20),

                UpdatedBy NVARCHAR(4000),
                CreatedBy NVARCHAR(4000),
                SourceFrom NVARCHAR(4000)
            ) j
            WHERE (t.TutorID = @TutorID) OR (t.Guid = @Guid);
            
            -- Retrieve updated details
            SELECT 200 AS ResultStatus, 'Tutor profile updated successfully' AS ResultMessage, ISNULL(@TutorID, t.TutorID) AS TutorID
            FROM Tracket_Master_TutorApplication t
            WHERE (t.TutorID = @TutorID) OR (t.Guid = @Guid);

            SELECT * FROM Tracket_Master_TutorApplication t
            WHERE (t.TutorID = @TutorID) OR (t.Guid = @Guid);
        END
        ELSE
        BEGIN
            -- Insert
            DECLARE @NewTutorID TABLE (TutorID INT);

            INSERT INTO Tracket_Master_TutorApplication (
                FullName, Email, LinkedInURL, WhyTeach,
                PrimaryExpertise, YearsExperience, NotableClients, TeachingHistory,
                CourseTitle, ShortDescription, CourseOutline, SampleVideoURL,
                CountryOfResidence, TaxID, PayoutMethod,
                Handle, AvatarUrl, Headline, Bio, Location, Timezone, PrimaryLanguage,
                SpokenLanguages, Expertise, Website, GitHub, Twitter, EmailVerified,
                Phone, PhoneVerified, IdentityVerified, ExpertVerified, Visibility,
                CreatedBy, CreatedDate, SourceFrom
            )
            OUTPUT inserted.TutorID INTO @NewTutorID
            SELECT 
                FullName, Email, LinkedInURL, WhyTeach,
                PrimaryExpertise, YearsExperience, NotableClients, TeachingHistory,
                CourseTitle, ShortDescription, CourseOutline, SampleVideoURL,
                CountryOfResidence, TaxID, PayoutMethod,
                Handle, AvatarUrl, Headline, Bio, Location, Timezone, PrimaryLanguage,
                SpokenLanguages, Expertise, Website, GitHub, Twitter, ISNULL(EmailVerified, 1),
                Phone, ISNULL(PhoneVerified, 1), ISNULL(IdentityVerified, 0), ISNULL(ExpertVerified, 1), ISNULL(Visibility, 'public'),
                CreatedBy, GETDATE(), SourceFrom
            FROM OPENJSON(@JsonData)
            WITH (
                FullName NVARCHAR(200),
                Email NVARCHAR(200),
                LinkedInURL NVARCHAR(500),
                WhyTeach NVARCHAR(MAX),
                PrimaryExpertise NVARCHAR(200),
                YearsExperience INT,
                NotableClients NVARCHAR(MAX),
                TeachingHistory NVARCHAR(MAX),
                CourseTitle NVARCHAR(200),
                ShortDescription NVARCHAR(500),
                CourseOutline NVARCHAR(MAX),
                SampleVideoURL NVARCHAR(500),
                CountryOfResidence NVARCHAR(100),
                TaxID NVARCHAR(100),
                PayoutMethod NVARCHAR(100),
                
                -- Profile details
                Handle NVARCHAR(100),
                AvatarUrl NVARCHAR(MAX),
                Headline NVARCHAR(500),
                Bio NVARCHAR(MAX),
                Location NVARCHAR(200),
                Timezone NVARCHAR(100),
                PrimaryLanguage NVARCHAR(100),
                SpokenLanguages NVARCHAR(500),
                Expertise NVARCHAR(500),
                Website NVARCHAR(500),
                GitHub NVARCHAR(200),
                Twitter NVARCHAR(200),
                EmailVerified BIT,
                Phone NVARCHAR(50),
                PhoneVerified BIT,
                IdentityVerified BIT,
                ExpertVerified BIT,
                Visibility NVARCHAR(20),

                CreatedBy NVARCHAR(4000),
                SourceFrom NVARCHAR(4000)
            );
            
            DECLARE @InsertedID INT;
            SELECT TOP 1 @InsertedID = TutorID FROM @NewTutorID;

            SELECT 201 AS ResultStatus, 'Tutor profile created successfully' AS ResultMessage, @InsertedID AS TutorID;

            SELECT * FROM Tracket_Master_TutorApplication WHERE TutorID = @InsertedID;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

GO
