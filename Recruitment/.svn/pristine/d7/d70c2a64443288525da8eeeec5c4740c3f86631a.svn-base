
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Usp_AddEditCareersSettings]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[Usp_AddEditCareersSettings]
GO

CREATE PROCEDURE [dbo].[Usp_AddEditCareersSettings]
    @JsonData NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @SettingsId BIGINT = TRY_CAST(JSON_VALUE(@JsonData, '$.settingsId') AS BIGINT);
        DECLARE @CompanyName NVARCHAR(250) = JSON_VALUE(@JsonData, '$.companyName');
        DECLARE @CompanyTagline NVARCHAR(500) = ISNULL(JSON_VALUE(@JsonData, '$.tagline'), JSON_VALUE(@JsonData, '$.companyTagline'));
        DECLARE @CompanyDescription NVARCHAR(MAX) = ISNULL(JSON_VALUE(@JsonData, '$.about'), JSON_VALUE(@JsonData, '$.companyDescription'));
        DECLARE @CompanyEmail NVARCHAR(250) = ISNULL(JSON_VALUE(@JsonData, '$.email'), JSON_VALUE(@JsonData, '$.companyEmail'));
        DECLARE @CompanyPhone NVARCHAR(50) = ISNULL(JSON_VALUE(@JsonData, '$.phone'), JSON_VALUE(@JsonData, '$.companyPhone'));
        DECLARE @CompanyAddress NVARCHAR(500) = ISNULL(JSON_VALUE(@JsonData, '$.address'), JSON_VALUE(@JsonData, '$.companyAddress'));
        DECLARE @CompanyCity NVARCHAR(100) = ISNULL(JSON_VALUE(@JsonData, '$.city'), JSON_VALUE(@JsonData, '$.companyCity'));
        DECLARE @CompanyState NVARCHAR(100) = ISNULL(JSON_VALUE(@JsonData, '$.state'), JSON_VALUE(@JsonData, '$.companyState'));
        DECLARE @CompanyCountry NVARCHAR(100) = ISNULL(JSON_VALUE(@JsonData, '$.country'), JSON_VALUE(@JsonData, '$.companyCountry'));
        DECLARE @CompanyZipCode NVARCHAR(20) = ISNULL(JSON_VALUE(@JsonData, '$.zipCode'), JSON_VALUE(@JsonData, '$.companyZipCode'));

        DECLARE @PrimaryColor NVARCHAR(50) = JSON_VALUE(@JsonData, '$.primaryColor');
        DECLARE @SecondaryColor NVARCHAR(50) = JSON_VALUE(@JsonData, '$.secondaryColor');
        DECLARE @AccentColor NVARCHAR(50) = JSON_VALUE(@JsonData, '$.accentColor');
        DECLARE @TextColor NVARCHAR(50) = JSON_VALUE(@JsonData, '$.textColor');
        DECLARE @BackgroundColor NVARCHAR(50) = ISNULL(JSON_VALUE(@JsonData, '$.bgColor'), JSON_VALUE(@JsonData, '$.backgroundColor'));
        DECLARE @LogoUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.logoUrl');
        DECLARE @CoverImageUrl NVARCHAR(500) = ISNULL(JSON_VALUE(@JsonData, '$.coverUrl'), JSON_VALUE(@JsonData, '$.coverImageUrl'));
        DECLARE @FaviconUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.faviconUrl');

        DECLARE @HeaderTitle NVARCHAR(250) = JSON_VALUE(@JsonData, '$.headerTitle');
        DECLARE @HeaderSubtitle NVARCHAR(500) = JSON_VALUE(@JsonData, '$.headerSubtitle');
        DECLARE @HeroImageUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.heroImageUrl');
        DECLARE @HeroButtonText NVARCHAR(100) = JSON_VALUE(@JsonData, '$.heroButtonText');
        DECLARE @HeroButtonUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.heroButtonUrl');
        DECLARE @HeaderLayoutId INT = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.headerLayout'), JSON_VALUE(@JsonData, '$.headerLayoutId')) AS INT);
        DECLARE @ShowHeroSection BIT = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.showHero'), JSON_VALUE(@JsonData, '$.showHeroSection')) AS BIT);
        DECLARE @ApplyButtonText NVARCHAR(100) = ISNULL(JSON_VALUE(@JsonData, '$.applyBtnText'), JSON_VALUE(@JsonData, '$.applyButtonText'));
        DECLARE @ButtonStyle NVARCHAR(50) = ISNULL(JSON_VALUE(@JsonData, '$.applyBtnStyle'), JSON_VALUE(@JsonData, '$.buttonStyle'));

        DECLARE @JobsPerPage INT = TRY_CAST(JSON_VALUE(@JsonData, '$.jobsPerPage') AS INT);
        DECLARE @ShowJobCount BIT = TRY_CAST(JSON_VALUE(@JsonData, '$.showJobCount') AS BIT);
        DECLARE @ShowFilters BIT = TRY_CAST(JSON_VALUE(@JsonData, '$.showFilters') AS BIT);
        DECLARE @DefaultSortBy NVARCHAR(50) = JSON_VALUE(@JsonData, '$.defaultSortBy');
        DECLARE @AllowJobSearch BIT = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.showSearch'), JSON_VALUE(@JsonData, '$.allowJobSearch')) AS BIT);
        DECLARE @JobLayoutStyle NVARCHAR(50) = ISNULL(JSON_VALUE(@JsonData, '$.jobListLayout'), JSON_VALUE(@JsonData, '$.jobLayoutStyle'));
        DECLARE @ShowSalary BIT = TRY_CAST(JSON_VALUE(@JsonData, '$.showSalary') AS BIT);
        DECLARE @ShowApplicants BIT = TRY_CAST(JSON_VALUE(@JsonData, '$.showApplicants') AS BIT);

        DECLARE @FooterTitle NVARCHAR(250) = JSON_VALUE(@JsonData, '$.footerTitle');
        DECLARE @FooterDescription NVARCHAR(MAX) = JSON_VALUE(@JsonData, '$.footerDescription');
        DECLARE @SocialFacebookUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.socialFacebookUrl');
        DECLARE @SocialTwitterUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.socialTwitterUrl');
        DECLARE @SocialLinkedInUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.socialLinkedInUrl');
        DECLARE @SocialInstagramUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.socialInstagramUrl');
        DECLARE @ShowFooter BIT = TRY_CAST(JSON_VALUE(@JsonData, '$.showFooter') AS BIT);
        DECLARE @FooterLayout NVARCHAR(50) = JSON_VALUE(@JsonData, '$.footerLayout');
        DECLARE @ShowPoweredByTracket BIT = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.showPoweredBy'), JSON_VALUE(@JsonData, '$.showPoweredByTracket')) AS BIT);
        DECLARE @ShowPrivacyPolicy BIT = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.showPrivacyLink'), JSON_VALUE(@JsonData, '$.showPrivacyPolicy')) AS BIT);
        DECLARE @ShowTermsCondition BIT = TRY_CAST(ISNULL(JSON_VALUE(@JsonData, '$.showTermsLink'), JSON_VALUE(@JsonData, '$.showTermsCondition')) AS BIT);

        DECLARE @MetaTitle NVARCHAR(250) = JSON_VALUE(@JsonData, '$.metaTitle');
        DECLARE @MetaDescription NVARCHAR(500) = JSON_VALUE(@JsonData, '$.metaDescription');
        DECLARE @MetaKeywords NVARCHAR(500) = JSON_VALUE(@JsonData, '$.metaKeywords');
        DECLARE @OgImageUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.ogImageUrl');
        DECLARE @CustomDomain NVARCHAR(250) = JSON_VALUE(@JsonData, '$.customDomain');
        DECLARE @EnableCustomDomain BIT = TRY_CAST(JSON_VALUE(@JsonData, '$.enableCustomDomain') AS BIT);
        DECLARE @AdditionalSettings NVARCHAR(MAX) = JSON_QUERY(@JsonData, '$.additionalSettings');

        DECLARE @UserActionBy NVARCHAR(100) = JSON_VALUE(@JsonData, '$.userActionBy');
        DECLARE @SourceFrom NVARCHAR(100) = JSON_VALUE(@JsonData, '$.sourceFrom');

        DECLARE @ResultStatus INT = 200;
        DECLARE @ResultMessage NVARCHAR(MAX) = 'Success';

        IF EXISTS (SELECT 1 FROM Tracket_Master_CareersSite WHERE SettingsId = @SettingsId)
        BEGIN
            UPDATE Tracket_Master_CareersSite
            SET CompanyName = @CompanyName, CompanyTagline = @CompanyTagline, CompanyDescription = @CompanyDescription,
                CompanyEmail = @CompanyEmail, CompanyPhone = @CompanyPhone, CompanyAddress = @CompanyAddress,
                CompanyCity = @CompanyCity, CompanyState = @CompanyState, CompanyCountry = @CompanyCountry,
                CompanyZipCode = @CompanyZipCode, PrimaryColor = @PrimaryColor, SecondaryColor = @SecondaryColor,
                AccentColor = @AccentColor, TextColor = @TextColor, BackgroundColor = @BackgroundColor,
                LogoUrl = @LogoUrl, CoverImageUrl = @CoverImageUrl, FaviconUrl = @FaviconUrl,
                HeaderTitle = @HeaderTitle, HeaderSubtitle = @HeaderSubtitle, HeroImageUrl = @HeroImageUrl,
                HeroButtonText = @HeroButtonText, HeroButtonUrl = @HeroButtonUrl, HeaderLayoutId = @HeaderLayoutId,
                ShowHeroSection = @ShowHeroSection, ApplyButtonText = @ApplyButtonText, ButtonStyle = @ButtonStyle,
                JobsPerPage = @JobsPerPage, ShowJobCount = @ShowJobCount, ShowFilters = @ShowFilters,
                DefaultSortBy = @DefaultSortBy, AllowJobSearch = @AllowJobSearch, JobLayoutStyle = @JobLayoutStyle,
                ShowSalary = @ShowSalary, ShowApplicants = @ShowApplicants, FooterTitle = @FooterTitle,
                FooterDescription = @FooterDescription, SocialFacebookUrl = @SocialFacebookUrl,
                SocialTwitterUrl = @SocialTwitterUrl, SocialLinkedInUrl = @SocialLinkedInUrl,
                SocialInstagramUrl = @SocialInstagramUrl, ShowFooter = @ShowFooter, FooterLayout = @FooterLayout,
                ShowPoweredByTracket = @ShowPoweredByTracket, ShowPrivacyPolicy = @ShowPrivacyPolicy,
                ShowTermsCondition = @ShowTermsCondition, MetaTitle = @MetaTitle, MetaDescription = @MetaDescription,
                MetaKeywords = @MetaKeywords, OgImageUrl = @OgImageUrl, CustomDomain = @CustomDomain,
                EnableCustomDomain = @EnableCustomDomain, AdditionalSettings = @AdditionalSettings,
                UpdatedBy = @UserActionBy, UpdatedDate = GETDATE(), SourceFrom = @SourceFrom
            WHERE SettingsId = @SettingsId;
            SET @ResultMessage = 'Settings updated successfully';
        END
        ELSE
        BEGIN
            INSERT INTO Tracket_Master_CareersSite (
                CompanyName, CompanyTagline, CompanyDescription, CompanyEmail, CompanyPhone, CompanyAddress,
                CompanyCity, CompanyState, CompanyCountry, CompanyZipCode, PrimaryColor, SecondaryColor,
                AccentColor, TextColor, BackgroundColor, LogoUrl, CoverImageUrl, FaviconUrl,
                HeaderTitle, HeaderSubtitle, HeroImageUrl, HeroButtonText, HeroButtonUrl, HeaderLayoutId,
                ShowHeroSection, ApplyButtonText, ButtonStyle, JobsPerPage, ShowJobCount, ShowFilters,
                DefaultSortBy, AllowJobSearch, JobLayoutStyle, ShowSalary, ShowApplicants, FooterTitle,
                FooterDescription, SocialFacebookUrl, SocialTwitterUrl, SocialLinkedInUrl, SocialInstagramUrl,
                ShowFooter, FooterLayout, ShowPoweredByTracket, ShowPrivacyPolicy, ShowTermsCondition,
                MetaTitle, MetaDescription, MetaKeywords, OgImageUrl, CustomDomain, EnableCustomDomain,
                AdditionalSettings, CreatedBy, CreatedDate, SourceFrom
            )
            VALUES (
                @CompanyName, @CompanyTagline, @CompanyDescription, @CompanyEmail, @CompanyPhone, @CompanyAddress,
                @CompanyCity, @CompanyState, @CompanyCountry, @CompanyZipCode, @PrimaryColor, @SecondaryColor,
                @AccentColor, @TextColor, @BackgroundColor, @LogoUrl, @CoverImageUrl, @FaviconUrl,
                @HeaderTitle, @HeaderSubtitle, @HeroImageUrl, @HeroButtonText, @HeroButtonUrl, @HeaderLayoutId,
                @ShowHeroSection, @ApplyButtonText, @ButtonStyle, @JobsPerPage, @ShowJobCount, @ShowFilters,
                @DefaultSortBy, @AllowJobSearch, @JobLayoutStyle, @ShowSalary, @ShowApplicants, @FooterTitle,
                @FooterDescription, @SocialFacebookUrl, @SocialTwitterUrl, @SocialLinkedInUrl, @SocialInstagramUrl,
                @ShowFooter, @FooterLayout, @ShowPoweredByTracket, @ShowPrivacyPolicy, @ShowTermsCondition,
                @MetaTitle, @MetaDescription, @MetaKeywords, @OgImageUrl, @CustomDomain, @EnableCustomDomain,
                @AdditionalSettings, @UserActionBy, GETDATE(), @SourceFrom
            );
            SET @SettingsId = SCOPE_IDENTITY();
            SET @ResultMessage = 'Settings created successfully';
        END

        SELECT @ResultStatus AS ResultStatus, @ResultMessage AS ResultMessage;

        SELECT SettingsId, CompanyName, CompanyTagline, CompanyDescription, CompanyEmail, CompanyPhone, CompanyAddress,
               CompanyCity, CompanyState, CompanyCountry, CompanyZipCode, PrimaryColor, SecondaryColor, AccentColor,
               TextColor, BackgroundColor, LogoUrl, CoverImageUrl, FaviconUrl, HeaderTitle, HeaderSubtitle,
               HeroImageUrl, HeroButtonText, HeroButtonUrl, ShowHeroSection, HeaderLayoutId, ApplyButtonText, ButtonStyle,
               JobsPerPage, ShowJobCount, ShowFilters, DefaultSortBy, AllowJobSearch, JobLayoutStyle,
               ShowSalary, ShowApplicants, FooterTitle, FooterDescription, SocialFacebookUrl, SocialTwitterUrl,
               SocialLinkedInUrl, SocialInstagramUrl, ShowFooter, FooterLayout, ShowPoweredByTracket,
               ShowPrivacyPolicy, ShowTermsCondition, MetaTitle, MetaDescription, MetaKeywords, OgImageUrl,
               CustomDomain, EnableCustomDomain, AdditionalSettings, IsDeleted, CreatedBy, CreatedDate,
               UpdatedBy, UpdatedDate, SourceFrom
        FROM Tracket_Master_CareersSite 
        WHERE SettingsId = @SettingsId;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
