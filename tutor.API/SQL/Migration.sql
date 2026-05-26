-- =============================================
-- Tutor Application Module Migration
-- =============================================

-- 1. Create Table
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tracket_Master_TutorApplication]') AND type in (N'U'))
BEGIN
    CREATE TABLE Tracket_Master_TutorApplication (
        TutorID INT IDENTITY(1,1) PRIMARY KEY,
        Guid UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
        
        -- Step 1 (About You)
        FullName NVARCHAR(200) NOT NULL,
        Email NVARCHAR(200) NOT NULL,
        LinkedInURL NVARCHAR(500),
        WhyTeach NVARCHAR(MAX),
        
        -- Step 2 (Expertise)
        PrimaryExpertise NVARCHAR(200),
        YearsExperience INT,
        NotableClients NVARCHAR(MAX),
        TeachingHistory NVARCHAR(MAX),
        
        -- Step 3 (First Course)
        CourseTitle NVARCHAR(200),
        ShortDescription NVARCHAR(500),
        CourseOutline NVARCHAR(MAX),
        SampleVideoURL NVARCHAR(500),
        
        -- Step 4 (Payouts)
        CountryOfResidence NVARCHAR(100),
        TaxID NVARCHAR(100),
        PayoutMethod NVARCHAR(100),
        
        -- Mandatory Columns
        IsActive BIT NOT NULL DEFAULT 1,
        IsDeleted BIT NOT NULL DEFAULT 0,
        CreatedBy NVARCHAR(4000),
        CreatedDate DATETIME NOT NULL DEFAULT GETDATE(),
        UpdatedBy NVARCHAR(4000),
        UpdatedDate DATETIME NULL,
        SourceFrom NVARCHAR(4000)
    );
END
GO

-- 2. Stored Procedures

-- USP_TutorApplication_Upsert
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
            UPDATE Tracket_Master_TutorApplication
            SET 
                FullName = j.FullName,
                Email = j.Email,
                LinkedInURL = j.LinkedInURL,
                WhyTeach = j.WhyTeach,
                PrimaryExpertise = j.PrimaryExpertise,
                YearsExperience = j.YearsExperience,
                NotableClients = j.NotableClients,
                TeachingHistory = j.TeachingHistory,
                CourseTitle = j.CourseTitle,
                ShortDescription = j.ShortDescription,
                CourseOutline = j.CourseOutline,
                SampleVideoURL = j.SampleVideoURL,
                CountryOfResidence = j.CountryOfResidence,
                TaxID = j.TaxID,
                PayoutMethod = j.PayoutMethod,
                UpdatedBy = ISNULL(j.UpdatedBy, j.CreatedBy),
                UpdatedDate = GETDATE(),
                SourceFrom = j.SourceFrom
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
                UpdatedBy NVARCHAR(4000),
                CreatedBy NVARCHAR(4000),
                SourceFrom NVARCHAR(4000)
            ) j
            WHERE (t.TutorID = @TutorID) OR (t.Guid = @Guid);
            
            SELECT 200 AS ResultStatus, 'Tutor application updated successfully' AS ResultMessage, @TutorID AS TutorID;
        END
        ELSE
        BEGIN
            -- Insert
            INSERT INTO Tracket_Master_TutorApplication (
                FullName, Email, LinkedInURL, WhyTeach,
                PrimaryExpertise, YearsExperience, NotableClients, TeachingHistory,
                CourseTitle, ShortDescription, CourseOutline, SampleVideoURL,
                CountryOfResidence, TaxID, PayoutMethod,
                CreatedBy, CreatedDate, SourceFrom
            )
            SELECT 
                FullName, Email, LinkedInURL, WhyTeach,
                PrimaryExpertise, YearsExperience, NotableClients, TeachingHistory,
                CourseTitle, ShortDescription, CourseOutline, SampleVideoURL,
                CountryOfResidence, TaxID, PayoutMethod,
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
                CreatedBy NVARCHAR(4000),
                SourceFrom NVARCHAR(4000)
            );
            
            SELECT 201 AS ResultStatus, 'Tutor application created successfully' AS ResultMessage, SCOPE_IDENTITY() AS TutorID;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- USP_TutorApplication_GetAll
CREATE OR ALTER PROCEDURE USP_TutorApplication_GetAll
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
        
        SELECT * FROM Tracket_Master_TutorApplication
        WHERE IsActive = 1 AND IsDeleted = 0;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- USP_TutorApplication_GetById
CREATE OR ALTER PROCEDURE USP_TutorApplication_GetById
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualTutorID INT;
        SELECT @ActualTutorID = TutorID FROM Tracket_Master_TutorApplication 
        WHERE (TRY_CAST(@Id AS UNIQUEIDENTIFIER) IS NOT NULL AND Guid = TRY_CAST(@Id AS UNIQUEIDENTIFIER))
           OR CAST(TutorID AS NVARCHAR(100)) = @Id;

        IF @ActualTutorID IS NULL
        BEGIN
            SELECT 404 AS ResultStatus, 'Tutor application not found' AS ResultMessage;
            RETURN;
        END

        SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

        SELECT * FROM Tracket_Master_TutorApplication
        WHERE TutorID = @ActualTutorID;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO

-- USP_TutorApplication_Delete
CREATE OR ALTER PROCEDURE USP_TutorApplication_Delete
    @Id NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @ActualTutorID INT;
        SELECT @ActualTutorID = TutorID FROM Tracket_Master_TutorApplication 
        WHERE (TRY_CAST(@Id AS UNIQUEIDENTIFIER) IS NOT NULL AND Guid = TRY_CAST(@Id AS UNIQUEIDENTIFIER))
           OR CAST(TutorID AS NVARCHAR(100)) = @Id;

        IF @ActualTutorID IS NULL
        BEGIN
            SELECT 404 AS ResultStatus, 'Tutor application not found' AS ResultMessage;
            RETURN;
        END

        UPDATE Tracket_Master_TutorApplication
        SET IsDeleted = 1, UpdatedDate = GETDATE()
        WHERE TutorID = @ActualTutorID;

        SELECT 200 AS ResultStatus, 'Tutor application deleted successfully' AS ResultMessage;
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
