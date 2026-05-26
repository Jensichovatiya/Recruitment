
-- Fix Usp_AddEditCareersSettings:
-- 1. Use NULLIF(value, '') so empty strings from frontend don't overwrite existing DB data
-- 2. Handle booleans sent as JSON true/false (not 'true'/'false' strings)

IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Usp_AddEditCareersSettings]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[Usp_AddEditCareersSettings]
GO

CREATE PROCEDURE [dbo].[Usp_AddEditCareersSettings]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @SettingsId BIGINT;

        -- Parse SettingsId from JSON
        SELECT @SettingsId = settingsId FROM OPENJSON(@JsonData) WITH (settingsId BIGINT);

        -- If SettingsId is 0 or NULL, try to find the latest existing record to update it
        IF ISNULL(@SettingsId, 0) = 0
        BEGIN
            SELECT TOP 1 @SettingsId = SettingsId
            FROM Tracket_Master_CareersSite
            WHERE ISNULL(IsDeleted, 0) = 0
            ORDER BY SettingsId DESC;
        END

        IF EXISTS (SELECT 1 FROM Tracket_Master_CareersSite WHERE SettingsId = @SettingsId)
        BEGIN
            -- UPDATE
            -- ISNULL(NULLIF(J.field,''), T.Column) means:
            --   if frontend sent non-empty string → use it
            --   if frontend sent null OR empty string → keep existing DB value
            -- For booleans: JSON_VALUE handles both 'true' string and true boolean
            UPDATE T
            SET
                CompanyName        = ISNULL(NULLIF(J.companyName, ''),    T.CompanyName),
                CompanyTagline     = ISNULL(NULLIF(J.tagline, ''),         T.CompanyTagline),
                CompanyDescription = ISNULL(NULLIF(J.about, ''),           T.CompanyDescription),
                CompanyEmail       = ISNULL(NULLIF(J.email, ''),           T.CompanyEmail),
                CompanyPhone       = ISNULL(NULLIF(J.phone, ''),           T.CompanyPhone),
                CompanyAddress     = ISNULL(NULLIF(J.address, ''),         T.CompanyAddress),
                PrimaryColor       = ISNULL(NULLIF(J.primaryColor, ''),    T.PrimaryColor),
                AccentColor        = ISNULL(NULLIF(J.accentColor, ''),     T.AccentColor),
                BackgroundColor    = ISNULL(NULLIF(J.bgColor, ''),         T.BackgroundColor),
                TextColor          = ISNULL(NULLIF(J.textColor, ''),       T.TextColor),
                LogoUrl            = ISNULL(NULLIF(J.logoUrl, ''),         T.LogoUrl),
                CoverImageUrl      = ISNULL(NULLIF(J.coverUrl, ''),        T.CoverImageUrl),
                HeaderTitle        = ISNULL(NULLIF(J.heroTitle, ''),       T.HeaderTitle),
                HeaderSubtitle     = ISNULL(NULLIF(J.heroSubtitle, ''),    T.HeaderSubtitle),
                ApplyButtonText    = ISNULL(NULLIF(J.applyBtnText, ''),    T.ApplyButtonText),
                JobLayoutStyle     = ISNULL(NULLIF(J.jobListLayout, ''),   T.JobLayoutStyle),
                FooterTitle        = ISNULL(NULLIF(J.footerText, ''),      T.FooterTitle),
                SourceFrom         = ISNULL(NULLIF(J.sourceFrom, ''),      T.SourceFrom),
                -- Booleans: JSON_VALUE reads from raw JSON and handles both true (boolean) and 'true' (string)
                ShowHeroSection     = CASE
                    WHEN JSON_VALUE(@JsonData, '$.showHero') IN ('true','1')       THEN 1
                    WHEN JSON_VALUE(@JsonData, '$.showHero') IN ('false','0')      THEN 0
                    ELSE T.ShowHeroSection END,
                ShowFilters         = CASE
                    WHEN JSON_VALUE(@JsonData, '$.showDeptFilter') IN ('true','1') OR
                         JSON_VALUE(@JsonData, '$.showLocationFilter') IN ('true','1') THEN 1
                    WHEN JSON_VALUE(@JsonData, '$.showDeptFilter') IN ('false','0') AND
                         JSON_VALUE(@JsonData, '$.showLocationFilter') IN ('false','0') THEN 0
                    ELSE T.ShowFilters END,
                AllowJobSearch      = CASE
                    WHEN JSON_VALUE(@JsonData, '$.showSearch') IN ('true','1')     THEN 1
                    WHEN JSON_VALUE(@JsonData, '$.showSearch') IN ('false','0')    THEN 0
                    ELSE T.AllowJobSearch END,
                ShowSalary          = CASE
                    WHEN JSON_VALUE(@JsonData, '$.showSalary') IN ('true','1')     THEN 1
                    WHEN JSON_VALUE(@JsonData, '$.showSalary') IN ('false','0')    THEN 0
                    ELSE T.ShowSalary END,
                ShowApplicants      = CASE
                    WHEN JSON_VALUE(@JsonData, '$.showApplicants') IN ('true','1') THEN 1
                    WHEN JSON_VALUE(@JsonData, '$.showApplicants') IN ('false','0') THEN 0
                    ELSE T.ShowApplicants END,
                ShowPoweredByTracket = CASE
                    WHEN JSON_VALUE(@JsonData, '$.showPoweredBy') IN ('true','1')  THEN 1
                    WHEN JSON_VALUE(@JsonData, '$.showPoweredBy') IN ('false','0') THEN 0
                    ELSE T.ShowPoweredByTracket END,
                ShowPrivacyPolicy   = CASE
                    WHEN JSON_VALUE(@JsonData, '$.showPrivacyLink') IN ('true','1') THEN 1
                    WHEN JSON_VALUE(@JsonData, '$.showPrivacyLink') IN ('false','0') THEN 0
                    ELSE T.ShowPrivacyPolicy END,
                ShowTermsCondition  = CASE
                    WHEN JSON_VALUE(@JsonData, '$.showTermsLink') IN ('true','1')  THEN 1
                    WHEN JSON_VALUE(@JsonData, '$.showTermsLink') IN ('false','0') THEN 0
                    ELSE T.ShowTermsCondition END,
                UpdatedBy   = 'Admin',
                UpdatedDate = GETDATE()
            FROM Tracket_Master_CareersSite T
            CROSS APPLY OPENJSON(@JsonData) WITH (
                companyName    NVARCHAR(255),
                tagline        NVARCHAR(255),
                about          NVARCHAR(MAX),
                email          NVARCHAR(255),
                phone          NVARCHAR(50),
                address        NVARCHAR(500),
                primaryColor   NVARCHAR(50),
                accentColor    NVARCHAR(50),
                bgColor        NVARCHAR(50),
                textColor      NVARCHAR(50),
                logoUrl        NVARCHAR(MAX),
                coverUrl       NVARCHAR(MAX),
                heroTitle      NVARCHAR(255),
                heroSubtitle   NVARCHAR(500),
                applyBtnText   NVARCHAR(100),
                jobListLayout  NVARCHAR(50),
                footerText     NVARCHAR(500),
                sourceFrom     NVARCHAR(50)
            ) J
            WHERE T.SettingsId = @SettingsId;

            SELECT 200 AS ResultStatus, 'Settings updated successfully' AS ResultMessage;
        END
        ELSE
        BEGIN
            -- INSERT
            INSERT INTO Tracket_Master_CareersSite (
                CompanyName, CompanyTagline, CompanyDescription, CompanyEmail, CompanyPhone, CompanyAddress,
                PrimaryColor, AccentColor, BackgroundColor, TextColor, LogoUrl, CoverImageUrl,
                HeaderTitle, HeaderSubtitle, ShowHeroSection, ApplyButtonText, JobLayoutStyle,
                ShowFilters, AllowJobSearch, ShowSalary, ShowApplicants, FooterTitle,
                ShowPoweredByTracket, ShowPrivacyPolicy, ShowTermsCondition,
                SourceFrom, CreatedBy, CreatedDate, IsDeleted
            )
            SELECT
                ISNULL(companyName,''), ISNULL(tagline,''), ISNULL(about,''), ISNULL(email,''), ISNULL(phone,''), ISNULL(address,''),
                ISNULL(primaryColor,''), ISNULL(accentColor,''), ISNULL(bgColor,'#ffffff'), ISNULL(textColor,'#1f2937'), ISNULL(logoUrl,''), ISNULL(coverUrl,''),
                ISNULL(heroTitle,''), ISNULL(heroSubtitle,''),
                CASE WHEN JSON_VALUE(@JsonData,'$.showHero') IN ('true','1') THEN 1 ELSE 0 END,
                ISNULL(applyBtnText,'Apply Now'), ISNULL(jobListLayout,'table'),
                CASE WHEN JSON_VALUE(@JsonData,'$.showDeptFilter') IN ('true','1') OR JSON_VALUE(@JsonData,'$.showLocationFilter') IN ('true','1') THEN 1 ELSE 1 END,
                CASE WHEN JSON_VALUE(@JsonData,'$.showSearch') IN ('false','0') THEN 0 ELSE 1 END,
                CASE WHEN JSON_VALUE(@JsonData,'$.showSalary') IN ('true','1') THEN 1 ELSE 0 END,
                CASE WHEN JSON_VALUE(@JsonData,'$.showApplicants') IN ('true','1') THEN 1 ELSE 0 END,
                ISNULL(footerText,''),
                CASE WHEN JSON_VALUE(@JsonData,'$.showPoweredBy') IN ('false','0') THEN 0 ELSE 1 END,
                CASE WHEN JSON_VALUE(@JsonData,'$.showPrivacyLink') IN ('false','0') THEN 0 ELSE 1 END,
                CASE WHEN JSON_VALUE(@JsonData,'$.showTermsLink') IN ('false','0') THEN 0 ELSE 1 END,
                ISNULL(sourceFrom,'Web'), 'Admin', GETDATE(), 0
            FROM OPENJSON(@JsonData) WITH (
                companyName    NVARCHAR(255),
                tagline        NVARCHAR(255),
                about          NVARCHAR(MAX),
                email          NVARCHAR(255),
                phone          NVARCHAR(50),
                address        NVARCHAR(500),
                primaryColor   NVARCHAR(50),
                accentColor    NVARCHAR(50),
                bgColor        NVARCHAR(50),
                textColor      NVARCHAR(50),
                logoUrl        NVARCHAR(MAX),
                coverUrl       NVARCHAR(MAX),
                heroTitle      NVARCHAR(255),
                heroSubtitle   NVARCHAR(500),
                applyBtnText   NVARCHAR(100),
                jobListLayout  NVARCHAR(50),
                footerText     NVARCHAR(500),
                sourceFrom     NVARCHAR(50)
            );

            SET @SettingsId = SCOPE_IDENTITY();
            SELECT 200 AS ResultStatus, 'Settings created successfully' AS ResultMessage;
        END

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
