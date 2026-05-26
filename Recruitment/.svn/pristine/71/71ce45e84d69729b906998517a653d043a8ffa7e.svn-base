
-- 1. Fix Usp_GetCareersSettings to return correct columns and order
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Usp_GetCareersSettings]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[Usp_GetCareersSettings]
GO

CREATE PROCEDURE [dbo].[Usp_GetCareersSettings]
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Table 0: Status
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Settings (Latest active record)
    SELECT TOP 1
        SettingsId,
        CompanyName,
        CompanyTagline AS tagline,
        CompanyDescription AS about,
        CompanyEmail AS email,
        CompanyPhone AS phone,
        CompanyAddress AS address,
        CompanyCity AS city,
        CompanyState AS state,
        CompanyCountry AS country,
        CompanyZipCode AS zipCode,
        PrimaryColor,
        SecondaryColor,
        AccentColor,
        TextColor,
        BackgroundColor AS bgColor,
        LogoUrl,
        CoverImageUrl AS coverUrl,
        FaviconUrl,
        HeaderTitle,
        HeaderSubtitle,
        HeroImageUrl,
        HeroButtonText,
        HeroButtonUrl,
        ShowHeroSection AS showHero,
        HeaderLayoutId AS headerLayout,
        ApplyButtonText AS applyBtnText,
        ButtonStyle AS applyBtnStyle,
        JobsPerPage,
        ShowJobCount,
        ShowFilters,
        DefaultSortBy,
        AllowJobSearch AS showSearch,
        JobLayoutStyle AS jobListLayout,
        ShowSalary,
        ShowApplicants,
        FooterTitle AS footerText,
        FooterDescription,
        SocialFacebookUrl,
        SocialTwitterUrl,
        SocialLinkedInUrl,
        SocialInstagramUrl,
        ShowFooter,
        FooterLayout,
        ShowPoweredByTracket AS showPoweredBy,
        ShowPrivacyPolicy AS showPrivacyLink,
        ShowTermsCondition AS showTermsLink,
        MetaTitle,
        MetaDescription,
        MetaKeywords,
        OgImageUrl,
        CustomDomain,
        EnableCustomDomain,
        AdditionalSettings,
        IsDeleted,
        CreatedBy,
        CreatedDate,
        UpdatedBy,
        UpdatedDate,
        SourceFrom
    FROM Tracket_Master_CareersSite
    WHERE ISNULL(IsDeleted, 0) = 0
    ORDER BY SettingsId DESC; -- Pick the latest ID
END
GO

-- 2. Fix Usp_AddEditCareersSettings to handle JSON properly and Update existing records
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
        
        -- Parse JSON
        SELECT @SettingsId = JSON_VALUE(@JsonData, '$.settingsId');

        -- If SettingsId is 0 or NULL, try to find the latest existing record to update it instead of creating a new one
        IF ISNULL(@SettingsId, 0) = 0
        BEGIN
            SELECT TOP 1 @SettingsId = SettingsId FROM Tracket_Master_CareersSite WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY SettingsId DESC;
        END

        IF EXISTS (SELECT 1 FROM Tracket_Master_CareersSite WHERE SettingsId = @SettingsId)
        BEGIN
            -- UPDATE
            UPDATE Tracket_Master_CareersSite
            SET 
                CompanyName = JSON_VALUE(@JsonData, '$.companyName'),
                CompanyTagline = JSON_VALUE(@JsonData, '$.tagline'),
                CompanyDescription = JSON_VALUE(@JsonData, '$.about'),
                CompanyEmail = JSON_VALUE(@JsonData, '$.email'),
                CompanyPhone = JSON_VALUE(@JsonData, '$.phone'),
                CompanyAddress = JSON_VALUE(@JsonData, '$.address'),
                PrimaryColor = JSON_VALUE(@JsonData, '$.primaryColor'),
                AccentColor = JSON_VALUE(@JsonData, '$.accentColor'),
                BackgroundColor = JSON_VALUE(@JsonData, '$.bgColor'),
                TextColor = JSON_VALUE(@JsonData, '$.textColor'),
                LogoUrl = JSON_VALUE(@JsonData, '$.logoUrl'),
                CoverImageUrl = JSON_VALUE(@JsonData, '$.coverUrl'),
                HeaderTitle = JSON_VALUE(@JsonData, '$.heroTitle'),
                HeaderSubtitle = JSON_VALUE(@JsonData, '$.heroSubtitle'),
                ShowHeroSection = CASE WHEN JSON_VALUE(@JsonData, '$.showHero') = 'true' THEN 1 ELSE 0 END,
                ApplyButtonText = JSON_VALUE(@JsonData, '$.applyBtnText'),
                JobLayoutStyle = JSON_VALUE(@JsonData, '$.jobListLayout'),
                ShowFilters = CASE WHEN JSON_VALUE(@JsonData, '$.showDeptFilter') = 'true' OR JSON_VALUE(@JsonData, '$.showLocationFilter') = 'true' THEN 1 ELSE 0 END,
                AllowJobSearch = CASE WHEN JSON_VALUE(@JsonData, '$.showSearch') = 'true' THEN 1 ELSE 0 END,
                ShowSalary = CASE WHEN JSON_VALUE(@JsonData, '$.showSalary') = 'true' THEN 1 ELSE 0 END,
                ShowApplicants = CASE WHEN JSON_VALUE(@JsonData, '$.showApplicants') = 'true' THEN 1 ELSE 0 END,
                FooterTitle = JSON_VALUE(@JsonData, '$.footerText'),
                ShowPoweredByTracket = CASE WHEN JSON_VALUE(@JsonData, '$.showPoweredBy') = 'true' THEN 1 ELSE 0 END,
                ShowPrivacyPolicy = CASE WHEN JSON_VALUE(@JsonData, '$.showPrivacyLink') = 'true' THEN 1 ELSE 0 END,
                ShowTermsCondition = CASE WHEN JSON_VALUE(@JsonData, '$.showTermsLink') = 'true' THEN 1 ELSE 0 END,
                UpdatedBy = 'Admin',
                UpdatedDate = GETDATE()
            WHERE SettingsId = @SettingsId;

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
                CreatedBy, CreatedDate, IsDeleted
            )
            VALUES (
                JSON_VALUE(@JsonData, '$.companyName'),
                JSON_VALUE(@JsonData, '$.tagline'),
                JSON_VALUE(@JsonData, '$.about'),
                JSON_VALUE(@JsonData, '$.email'),
                JSON_VALUE(@JsonData, '$.phone'),
                JSON_VALUE(@JsonData, '$.address'),
                JSON_VALUE(@JsonData, '$.primaryColor'),
                JSON_VALUE(@JsonData, '$.accentColor'),
                JSON_VALUE(@JsonData, '$.bgColor'),
                JSON_VALUE(@JsonData, '$.textColor'),
                JSON_VALUE(@JsonData, '$.logoUrl'),
                JSON_VALUE(@JsonData, '$.coverUrl'),
                JSON_VALUE(@JsonData, '$.heroTitle'),
                JSON_VALUE(@JsonData, '$.heroSubtitle'),
                CASE WHEN JSON_VALUE(@JsonData, '$.showHero') = 'true' THEN 1 ELSE 0 END,
                JSON_VALUE(@JsonData, '$.applyBtnText'),
                JSON_VALUE(@JsonData, '$.jobListLayout'),
                CASE WHEN JSON_VALUE(@JsonData, '$.showDeptFilter') = 'true' OR JSON_VALUE(@JsonData, '$.showLocationFilter') = 'true' THEN 1 ELSE 0 END,
                CASE WHEN JSON_VALUE(@JsonData, '$.showSearch') = 'true' THEN 1 ELSE 0 END,
                CASE WHEN JSON_VALUE(@JsonData, '$.showSalary') = 'true' THEN 1 ELSE 0 END,
                CASE WHEN JSON_VALUE(@JsonData, '$.showApplicants') = 'true' THEN 1 ELSE 0 END,
                JSON_VALUE(@JsonData, '$.footerText'),
                CASE WHEN JSON_VALUE(@JsonData, '$.showPoweredBy') = 'true' THEN 1 ELSE 0 END,
                CASE WHEN JSON_VALUE(@JsonData, '$.showPrivacyLink') = 'true' THEN 1 ELSE 0 END,
                CASE WHEN JSON_VALUE(@JsonData, '$.showTermsLink') = 'true' THEN 1 ELSE 0 END,
                'Admin', GETDATE(), 0
            );
            
            SET @SettingsId = SCOPE_IDENTITY();
            SELECT 200 AS ResultStatus, 'Settings created successfully' AS ResultMessage;
        END

        -- Return the updated/created record
        SELECT * FROM Tracket_Master_CareersSite WHERE SettingsId = @SettingsId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
