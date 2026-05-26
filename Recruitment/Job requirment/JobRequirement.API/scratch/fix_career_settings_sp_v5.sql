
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
        
        -- Parse SettingsId from JSON using OPENJSON (which handles NVARCHAR(MAX))
        SELECT @SettingsId = settingsId FROM OPENJSON(@JsonData) WITH (settingsId BIGINT);

        -- If SettingsId is 0 or NULL, try to find the latest existing record to update it
        IF ISNULL(@SettingsId, 0) = 0
        BEGIN
            SELECT TOP 1 @SettingsId = SettingsId FROM Tracket_Master_CareersSite WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY SettingsId DESC;
        END

        IF EXISTS (SELECT 1 FROM Tracket_Master_CareersSite WHERE SettingsId = @SettingsId)
        BEGIN
            -- UPDATE (Use OPENJSON to extract large strings correctly)
            UPDATE T
            SET 
                CompanyName = ISNULL(J.companyName, T.CompanyName),
                CompanyTagline = ISNULL(J.tagline, T.CompanyTagline),
                CompanyDescription = ISNULL(J.about, T.CompanyDescription),
                CompanyEmail = ISNULL(J.email, T.CompanyEmail),
                CompanyPhone = ISNULL(J.phone, T.CompanyPhone),
                CompanyAddress = ISNULL(J.address, T.CompanyAddress),
                PrimaryColor = ISNULL(J.primaryColor, T.PrimaryColor),
                AccentColor = ISNULL(J.accentColor, T.AccentColor),
                BackgroundColor = ISNULL(J.bgColor, T.BackgroundColor),
                TextColor = ISNULL(J.textColor, T.TextColor),
                LogoUrl = ISNULL(J.logoUrl, T.LogoUrl),
                CoverImageUrl = ISNULL(J.coverUrl, T.CoverImageUrl),
                HeaderTitle = ISNULL(J.heroTitle, T.HeaderTitle),
                HeaderSubtitle = ISNULL(J.heroSubtitle, T.HeaderSubtitle),
                ShowHeroSection = CASE WHEN J.showHero = 'true' THEN 1 WHEN J.showHero = 'false' THEN 0 ELSE T.ShowHeroSection END,
                ApplyButtonText = ISNULL(J.applyBtnText, T.ApplyButtonText),
                JobLayoutStyle = ISNULL(J.jobListLayout, T.JobLayoutStyle),
                ShowFilters = CASE WHEN J.showDeptFilter = 'true' OR J.showLocationFilter = 'true' THEN 1 WHEN J.showDeptFilter = 'false' AND J.showLocationFilter = 'false' THEN 0 ELSE T.ShowFilters END,
                AllowJobSearch = CASE WHEN J.showSearch = 'true' THEN 1 WHEN J.showSearch = 'false' THEN 0 ELSE T.AllowJobSearch END,
                ShowSalary = CASE WHEN J.showSalary = 'true' THEN 1 WHEN J.showSalary = 'false' THEN 0 ELSE T.ShowSalary END,
                ShowApplicants = CASE WHEN J.showApplicants = 'true' THEN 1 WHEN J.showApplicants = 'false' THEN 0 ELSE T.ShowApplicants END,
                FooterTitle = ISNULL(J.footerText, T.FooterTitle),
                ShowPoweredByTracket = CASE WHEN J.showPoweredBy = 'true' THEN 1 WHEN J.showPoweredBy = 'false' THEN 0 ELSE T.ShowPoweredByTracket END,
                ShowPrivacyPolicy = CASE WHEN J.showPrivacyLink = 'true' THEN 1 WHEN J.showPrivacyLink = 'false' THEN 0 ELSE T.ShowPrivacyPolicy END,
                ShowTermsCondition = CASE WHEN J.showTermsLink = 'true' THEN 1 WHEN J.showTermsLink = 'false' THEN 0 ELSE T.ShowTermsCondition END,
                EnableCustomDomain = CASE WHEN J.enableCustomDomain = 'true' THEN 1 WHEN J.enableCustomDomain = 'false' THEN 0 ELSE T.EnableCustomDomain END,
                SourceFrom = ISNULL(J.sourceFrom, T.SourceFrom),
                UpdatedBy = 'Admin',
                UpdatedDate = GETDATE()
            FROM Tracket_Master_CareersSite T
            CROSS APPLY OPENJSON(@JsonData) WITH (
                companyName NVARCHAR(255),
                tagline NVARCHAR(255),
                about NVARCHAR(MAX),
                email NVARCHAR(255),
                phone NVARCHAR(50),
                address NVARCHAR(500),
                primaryColor NVARCHAR(50),
                accentColor NVARCHAR(50),
                bgColor NVARCHAR(50),
                textColor NVARCHAR(50),
                logoUrl NVARCHAR(MAX),
                coverUrl NVARCHAR(MAX),
                heroTitle NVARCHAR(255),
                heroSubtitle NVARCHAR(500),
                showHero NVARCHAR(10),
                applyBtnText NVARCHAR(100),
                jobListLayout NVARCHAR(50),
                showDeptFilter NVARCHAR(10),
                showLocationFilter NVARCHAR(10),
                showSearch NVARCHAR(10),
                showSalary NVARCHAR(10),
                showApplicants NVARCHAR(10),
                footerText NVARCHAR(500),
                showPoweredBy NVARCHAR(10),
                showPrivacyLink NVARCHAR(10),
                showTermsLink NVARCHAR(10),
                enableCustomDomain NVARCHAR(10),
                sourceFrom NVARCHAR(50)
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
                ShowPoweredByTracket, ShowPrivacyPolicy, ShowTermsCondition, EnableCustomDomain,
                SourceFrom, CreatedBy, CreatedDate, IsDeleted
            )
            SELECT 
                ISNULL(companyName, ''), ISNULL(tagline, ''), ISNULL(about, ''), ISNULL(email, ''), ISNULL(phone, ''), ISNULL(address, ''),
                ISNULL(primaryColor, ''), ISNULL(accentColor, ''), ISNULL(bgColor, '#ffffff'), ISNULL(textColor, '#212121'), ISNULL(logoUrl, ''), ISNULL(coverUrl, ''),
                ISNULL(heroTitle, ''), ISNULL(heroSubtitle, ''), CASE WHEN showHero = 'true' THEN 1 ELSE 0 END, ISNULL(applyBtnText, 'Apply Now'), ISNULL(jobListLayout, 'table'),
                CASE WHEN showDeptFilter = 'true' OR showLocationFilter = 'true' THEN 1 ELSE 0 END, CASE WHEN showSearch = 'true' THEN 1 ELSE 0 END,
                CASE WHEN showSalary = 'true' THEN 1 ELSE 0 END, CASE WHEN showApplicants = 'true' THEN 1 ELSE 0 END, ISNULL(footerText, ''),
                CASE WHEN showPoweredBy = 'true' THEN 1 ELSE 0 END, CASE WHEN showPrivacyLink = 'true' THEN 1 ELSE 0 END, CASE WHEN showTermsLink = 'true' THEN 1 ELSE 0 END,
                CASE WHEN enableCustomDomain = 'true' THEN 1 ELSE 0 END, ISNULL(sourceFrom, 'Web'), 'Admin', GETDATE(), 0
            FROM OPENJSON(@JsonData) WITH (
                companyName NVARCHAR(255),
                tagline NVARCHAR(255),
                about NVARCHAR(MAX),
                email NVARCHAR(255),
                phone NVARCHAR(50),
                address NVARCHAR(500),
                primaryColor NVARCHAR(50),
                accentColor NVARCHAR(50),
                bgColor NVARCHAR(50),
                textColor NVARCHAR(50),
                logoUrl NVARCHAR(MAX),
                coverUrl NVARCHAR(MAX),
                heroTitle NVARCHAR(255),
                heroSubtitle NVARCHAR(500),
                showHero NVARCHAR(10),
                applyBtnText NVARCHAR(100),
                jobListLayout NVARCHAR(50),
                showDeptFilter NVARCHAR(10),
                showLocationFilter NVARCHAR(10),
                showSearch NVARCHAR(10),
                showSalary NVARCHAR(10),
                showApplicants NVARCHAR(10),
                footerText NVARCHAR(500),
                showPoweredBy NVARCHAR(10),
                showPrivacyLink NVARCHAR(10),
                showTermsLink NVARCHAR(10),
                enableCustomDomain NVARCHAR(10),
                sourceFrom NVARCHAR(50)
            );
            
            SET @SettingsId = SCOPE_IDENTITY();
            SELECT 200 AS ResultStatus, 'Settings created successfully' AS ResultMessage;
        END

        SELECT * FROM Tracket_Master_CareersSite WHERE SettingsId = @SettingsId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
