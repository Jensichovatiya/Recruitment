$path = "d:\Maitri\tutor\tutor\Recruitment\Job requirment\SQL\script.sql"
$content = Get-Content -Raw -Encoding Unicode -Path $path

# 1. Update Usp_GetCareersSettings
$newGetSp = @"
CREATE OR ALTER PROCEDURE [dbo].[Usp_GetCareersSettings]
    @IsPublished BIT = 0
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @SettingsId BIGINT;
    
    -- Try to find the exact requested state (published or draft)
    SELECT TOP 1 @SettingsId = SettingsId 
    FROM Tracket_Master_CareersSite 
    WHERE IsPublished = @IsPublished AND ISNULL(IsDeleted, 0) = 0
    ORDER BY SettingsId DESC;

    -- Fallback: if we want Published but none exists, fallback to Draft
    IF @SettingsId IS NULL AND @IsPublished = 1
    BEGIN
        SELECT TOP 1 @SettingsId = SettingsId 
        FROM Tracket_Master_CareersSite 
        WHERE IsPublished = 0 AND ISNULL(IsDeleted, 0) = 0
        ORDER BY SettingsId DESC;
    END

    -- Ultimate fallback if completely empty
    IF @SettingsId IS NULL
    BEGIN
        SELECT TOP 1 @SettingsId = SettingsId 
        FROM Tracket_Master_CareersSite 
        WHERE ISNULL(IsDeleted, 0) = 0
        ORDER BY SettingsId DESC;
    END

    SELECT 
        SettingsId, CompanyName, CompanyTagline, CompanyDescription,
        CompanyEmail, CompanyPhone, CompanyAddress, CompanyCity, CompanyState,
        CompanyCountry, CompanyZipCode, PrimaryColor, SecondaryColor, AccentColor,
        TextColor, BackgroundColor, LogoUrl, CoverImageUrl, FaviconUrl,
        HeaderTitle, HeaderSubtitle, HeroImageUrl, HeroButtonText, HeroButtonUrl,
        ShowHeroSection,
        HeaderLayoutId,
        ApplyButtonText, ButtonStyle,
        JobsPerPage, ShowJobCount, ShowFilters, DefaultSortBy, AllowJobSearch,
        JobLayoutStyle,
        CASE 
            WHEN JobLayoutStyle = 'grid' THEN 32
            WHEN JobLayoutStyle = 'table' THEN 31
            WHEN JobLayoutStyle = 'compact' THEN 33
            ELSE NULL
        END as LayoutStyleId,
        ShowSalary, ShowApplicants,
        FooterTitle, FooterDescription, SocialFacebookUrl, SocialTwitterUrl,
        SocialLinkedInUrl, SocialInstagramUrl, ShowFooter, FooterLayout,
        ShowPoweredByTracket, ShowPrivacyPolicy, ShowTermsCondition,
        MetaTitle, MetaDescription, MetaKeywords, OgImageUrl,
        CustomDomain, EnableCustomDomain, AdditionalSettings,
        IsDeleted, CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, SourceFrom, IsPublished
    FROM Tracket_Master_CareersSite
    WHERE SettingsId = @SettingsId AND ISNULL(IsDeleted, 0) = 0;
END
"@

$getPattern = "(?s)CREATE\s+PROCEDURE\s+\[dbo\]\.\[Usp_GetCareersSettings\].*?FROM\s+Tracket_Master_CareersSite\s+WHERE\s+ISNULL\(IsDeleted,\s*0\)\s*=\s*0"

if ($content -match $getPattern) {
    $content = [System.Text.RegularExpressions.Regex]::Replace($content, $getPattern, $newGetSp)
    Write-Output "Usp_GetCareersSettings successfully replaced in script.sql"
} else {
    Write-Output "Warning: Could not replace Usp_GetCareersSettings automatically via regex"
}

# 2. Update Usp_AddEditCareersSettings
# We can match from CREATE PROCEDURE Usp_AddEditCareersSettings to the END.
$newAddEditSp = @"
CREATE OR ALTER PROCEDURE [dbo].[Usp_AddEditCareersSettings]
    @JsonData NVARCHAR(MAX),
    @ForceInsert BIT = 0
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @SettingsId BIGINT;
    DECLARE @StatusCode INT = 200;
    DECLARE @Message NVARCHAR(250) = 'Settings saved successfully';
    
    -- Variables for extraction
    DECLARE @ParsedSettingsId BIGINT = TRY_CAST(JSON_VALUE(@JsonData, '$.settingsId') AS BIGINT);
    DECLARE @CompanyName NVARCHAR(250) = JSON_VALUE(@JsonData, '$.companyName');
    DECLARE @CompanyTagline NVARCHAR(250) = JSON_VALUE(@JsonData, '$.companyTagline');
    DECLARE @CompanyDescription NVARCHAR(MAX) = JSON_VALUE(@JsonData, '$.companyDescription');
    DECLARE @CompanyEmail NVARCHAR(250) = JSON_VALUE(@JsonData, '$.companyEmail');
    DECLARE @CompanyPhone NVARCHAR(250) = JSON_VALUE(@JsonData, '$.companyPhone');
    DECLARE @CompanyAddress NVARCHAR(500) = JSON_VALUE(@JsonData, '$.companyAddress');
    DECLARE @CompanyCity NVARCHAR(100) = JSON_VALUE(@JsonData, '$.companyCity');
    DECLARE @CompanyState NVARCHAR(100) = JSON_VALUE(@JsonData, '$.companyState');
    DECLARE @CompanyCountry NVARCHAR(100) = JSON_VALUE(@JsonData, '$.companyCountry');
    DECLARE @CompanyZipCode NVARCHAR(20) = JSON_VALUE(@JsonData, '$.companyZipCode');
    DECLARE @PrimaryColor NVARCHAR(50) = JSON_VALUE(@JsonData, '$.primaryColor');
    DECLARE @SecondaryColor NVARCHAR(50) = JSON_VALUE(@JsonData, '$.secondaryColor');
    DECLARE @AccentColor NVARCHAR(50) = JSON_VALUE(@JsonData, '$.accentColor');
    DECLARE @TextColor NVARCHAR(50) = JSON_VALUE(@JsonData, '$.textColor');
    DECLARE @BackgroundColor NVARCHAR(50) = JSON_VALUE(@JsonData, '$.backgroundColor');
    DECLARE @LogoUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.logoUrl');
    DECLARE @CoverImageUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.coverImageUrl');
    DECLARE @FaviconUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.faviconUrl');
    DECLARE @HeaderTitle NVARCHAR(250) = JSON_VALUE(@JsonData, '$.headerTitle');
    DECLARE @HeaderSubtitle NVARCHAR(500) = JSON_VALUE(@JsonData, '$.headerSubtitle');
    DECLARE @HeroImageUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.heroImageUrl');
    DECLARE @HeroButtonText NVARCHAR(100) = JSON_VALUE(@JsonData, '$.heroButtonText');
    DECLARE @HeroButtonUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.heroButtonUrl');
    DECLARE @HeaderLayoutId INT = TRY_CAST(JSON_VALUE(@JsonData, '$.headerLayoutId') AS INT);
    DECLARE @ShowHeroSection BIT = ISNULL(COALESCE(TRY_CAST(JSON_VALUE(@JsonData, '$.showHeroSection') AS BIT), TRY_CAST(JSON_VALUE(@JsonData, '$.showHero') AS BIT)), 1);
    DECLARE @ApplyButtonText NVARCHAR(100) = JSON_VALUE(@JsonData, '$.applyButtonText');
    DECLARE @ButtonStyle NVARCHAR(50) = JSON_VALUE(@JsonData, '$.buttonStyle');
    DECLARE @JobsPerPage INT = ISNULL(TRY_CAST(JSON_VALUE(@JsonData, '$.jobsPerPage') AS INT), 10);
    DECLARE @ShowJobCount BIT = ISNULL(TRY_CAST(JSON_VALUE(@JsonData, '$.showJobCount') AS BIT), 1);
    DECLARE @ShowFilters BIT = ISNULL(COALESCE(TRY_CAST(JSON_VALUE(@JsonData, '$.showFilters') AS BIT), TRY_CAST(JSON_VALUE(@JsonData, '$.showDeptFilter') AS BIT), TRY_CAST(JSON_VALUE(@JsonData, '$.showLocationFilter') AS BIT)), 1);
    DECLARE @DefaultSortBy NVARCHAR(50) = JSON_VALUE(@JsonData, '$.defaultSortBy');
    DECLARE @AllowJobSearch BIT = ISNULL(COALESCE(TRY_CAST(JSON_VALUE(@JsonData, '$.allowJobSearch') AS BIT), TRY_CAST(JSON_VALUE(@JsonData, '$.showSearch') AS BIT)), 1);
    DECLARE @JobLayoutStyle NVARCHAR(50) = JSON_VALUE(@JsonData, '$.jobLayoutStyle');
    DECLARE @ShowSalary BIT = ISNULL(TRY_CAST(JSON_VALUE(@JsonData, '$.showSalary') AS BIT), 0);
    DECLARE @ShowApplicants BIT = ISNULL(TRY_CAST(JSON_VALUE(@JsonData, '$.showApplicants') AS BIT), 0);
    DECLARE @FooterTitle NVARCHAR(250) = JSON_VALUE(@JsonData, '$.footerTitle');
    DECLARE @FooterDescription NVARCHAR(MAX) = JSON_VALUE(@JsonData, '$.footerDescription');
    DECLARE @SocialFacebookUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.socialFacebookUrl');
    DECLARE @SocialTwitterUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.socialTwitterUrl');
    DECLARE @SocialLinkedInUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.socialLinkedInUrl');
    DECLARE @SocialInstagramUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.socialInstagramUrl');
    DECLARE @ShowFooter BIT = ISNULL(TRY_CAST(JSON_VALUE(@JsonData, '$.showFooter') AS BIT), 1);
    DECLARE @FooterLayout NVARCHAR(50) = JSON_VALUE(@JsonData, '$.footerLayout');
    DECLARE @ShowPoweredByTracket BIT = ISNULL(TRY_CAST(JSON_VALUE(@JsonData, '$.showPoweredByTracket') AS BIT), 1);
    DECLARE @ShowPrivacyPolicy BIT = ISNULL(TRY_CAST(JSON_VALUE(@JsonData, '$.showPrivacyPolicy') AS BIT), 1);
    DECLARE @ShowTermsCondition BIT = ISNULL(TRY_CAST(JSON_VALUE(@JsonData, '$.showTermsCondition') AS BIT), 1);
    DECLARE @MetaTitle NVARCHAR(250) = JSON_VALUE(@JsonData, '$.metaTitle');
    DECLARE @MetaDescription NVARCHAR(500) = JSON_VALUE(@JsonData, '$.metaDescription');
    DECLARE @MetaKeywords NVARCHAR(500) = JSON_VALUE(@JsonData, '$.metaKeywords');
    DECLARE @OgImageUrl NVARCHAR(500) = JSON_VALUE(@JsonData, '$.ogImageUrl');
    DECLARE @CustomDomain NVARCHAR(250) = JSON_VALUE(@JsonData, '$.customDomain');
    DECLARE @EnableCustomDomain BIT = ISNULL(TRY_CAST(JSON_VALUE(@JsonData, '$.enableCustomDomain') AS BIT), 0);
    DECLARE @AdditionalSettings NVARCHAR(MAX) = JSON_VALUE(@JsonData, '$.additionalSettings');
    DECLARE @UserActionBy NVARCHAR(100) = JSON_VALUE(@JsonData, '$.userActionBy');
    DECLARE @SourceFrom NVARCHAR(100) = JSON_VALUE(@JsonData, '$.sourceFrom');

    -- Always update/target the Draft record (IsPublished = 0)
    SELECT TOP 1 @SettingsId = SettingsId FROM Tracket_Master_CareersSite WHERE IsPublished = 0 AND IsDeleted = 0;

    IF @SettingsId IS NOT NULL AND @SettingsId > 0
    BEGIN
        UPDATE Tracket_Master_CareersSite SET 
            CompanyName=@CompanyName, CompanyTagline=@CompanyTagline, CompanyDescription=@CompanyDescription,
            CompanyEmail=@CompanyEmail, CompanyPhone=@CompanyPhone, CompanyAddress=@CompanyAddress,
            CompanyCity=@CompanyCity, CompanyState=@CompanyState, CompanyCountry=@CompanyCountry,
            CompanyZipCode=@CompanyZipCode, PrimaryColor=@PrimaryColor, SecondaryColor=@SecondaryColor,
            AccentColor=@AccentColor, TextColor=@TextColor, BackgroundColor=@BackgroundColor,
            LogoUrl=@LogoUrl, CoverImageUrl=@CoverImageUrl, FaviconUrl=@FaviconUrl,
            HeaderTitle=@HeaderTitle, HeaderSubtitle=@HeaderSubtitle, HeroImageUrl=@HeroImageUrl,
            HeroButtonText=@HeroButtonText, HeroButtonUrl=@HeroButtonUrl, HeaderLayoutId=@HeaderLayoutId,
            ShowHeroSection=@ShowHeroSection, ApplyButtonText=@ApplyButtonText, ButtonStyle=@ButtonStyle,
            JobsPerPage=@JobsPerPage, ShowJobCount=@ShowJobCount, ShowFilters=@ShowFilters,
            DefaultSortBy=@DefaultSortBy, AllowJobSearch=@AllowJobSearch, JobLayoutStyle=@JobLayoutStyle,
            ShowSalary=@ShowSalary, ShowApplicants=@ShowApplicants, FooterTitle=@FooterTitle,
            FooterDescription=@FooterDescription, SocialFacebookUrl=@SocialFacebookUrl,
            SocialTwitterUrl=@SocialTwitterUrl, SocialLinkedInUrl=@SocialLinkedInUrl,
            SocialInstagramUrl=@SocialInstagramUrl, ShowFooter=@ShowFooter, FooterLayout=@FooterLayout,
            ShowPoweredByTracket=@ShowPoweredByTracket, ShowPrivacyPolicy=@ShowPrivacyPolicy,
            ShowTermsCondition=@ShowTermsCondition, MetaTitle=@MetaTitle, MetaDescription=@MetaDescription,
            MetaKeywords=@MetaKeywords, OgImageUrl=@OgImageUrl, CustomDomain=@CustomDomain,
            EnableCustomDomain=@EnableCustomDomain, AdditionalSettings=@AdditionalSettings,
            UpdatedBy=@UserActionBy, UpdatedDate=GETDATE()
        WHERE SettingsId = @SettingsId AND IsDeleted = 0;
        SET @Message = 'Settings updated successfully';
    END
    ELSE
    BEGIN
        INSERT INTO Tracket_Master_CareersSite (
            CompanyName, CompanyTagline, CompanyDescription, CompanyEmail,
            CompanyPhone, CompanyAddress, CompanyCity, CompanyState, CompanyCountry,
            CompanyZipCode, PrimaryColor, SecondaryColor, AccentColor, TextColor,
            BackgroundColor, LogoUrl, CoverImageUrl, FaviconUrl, HeaderTitle,
            HeaderSubtitle, HeroImageUrl, HeroButtonText, HeroButtonUrl,
            HeaderLayoutId, ShowHeroSection, ApplyButtonText, ButtonStyle,
            JobsPerPage, ShowJobCount, ShowFilters, DefaultSortBy, AllowJobSearch,
            JobLayoutStyle, ShowSalary, ShowApplicants, FooterTitle,
            FooterDescription, SocialFacebookUrl, SocialTwitterUrl, SocialLinkedInUrl,
            SocialInstagramUrl, ShowFooter, FooterLayout, ShowPoweredByTracket,
            ShowPrivacyPolicy, ShowTermsCondition, MetaTitle, MetaDescription,
            MetaKeywords, OgImageUrl, CustomDomain, EnableCustomDomain,
            AdditionalSettings, CreatedBy, CreatedDate, SourceFrom, IsDeleted, IsPublished
        ) VALUES (
            @CompanyName, @CompanyTagline, @CompanyDescription, @CompanyEmail,
            @CompanyPhone, @CompanyAddress, @CompanyCity, @CompanyState, @CompanyCountry,
            @CompanyZipCode, @PrimaryColor, @SecondaryColor, @AccentColor, @TextColor,
            @BackgroundColor, @LogoUrl, @CoverImageUrl, @FaviconUrl, @HeaderTitle,
            @HeaderSubtitle, @HeroImageUrl, @HeroButtonText, @HeroButtonUrl,
            @HeaderLayoutId, @ShowHeroSection, @ApplyButtonText, @ButtonStyle,
            @JobsPerPage, @ShowJobCount, @ShowFilters, @DefaultSortBy, @AllowJobSearch,
            @JobLayoutStyle, @ShowSalary, @ShowApplicants, @FooterTitle,
            @FooterDescription, @SocialFacebookUrl, @SocialTwitterUrl, @SocialLinkedInUrl,
            @SocialInstagramUrl, @ShowFooter, @FooterLayout, @ShowPoweredByTracket,
            @ShowPrivacyPolicy, @ShowTermsCondition, @MetaTitle, @MetaDescription,
            @MetaKeywords, @OgImageUrl, @CustomDomain, @EnableCustomDomain,
            @AdditionalSettings, @UserActionBy, GETDATE(), @SourceFrom, 0, 0
        );
        SET @SettingsId = SCOPE_IDENTITY();
        SET @StatusCode = 201;
        SET @Message = 'Settings created successfully';
    END

    SELECT @StatusCode AS StatusCode, @Message AS Message, @SettingsId AS NewId;

    SELECT SettingsId, CompanyName, CompanyTagline, CompanyDescription,
        CompanyEmail, CompanyPhone, CompanyAddress, CompanyCity, CompanyState,
        CompanyCountry, CompanyZipCode, PrimaryColor, SecondaryColor, AccentColor,
        TextColor, BackgroundColor, LogoUrl, CoverImageUrl, FaviconUrl,
        HeaderTitle, HeaderSubtitle, HeroImageUrl, HeroButtonText, HeroButtonUrl,
        ShowHeroSection, HeaderLayoutId, ApplyButtonText, ButtonStyle,
        JobsPerPage, ShowJobCount, ShowFilters, DefaultSortBy, AllowJobSearch,
        JobLayoutStyle,
        CASE 
            WHEN JobLayoutStyle = 'grid' THEN 32
            WHEN JobLayoutStyle = 'table' THEN 31
            WHEN JobLayoutStyle = 'compact' THEN 33
            ELSE NULL
        END AS LayoutStyleId,
        ShowSalary, ShowApplicants, FooterTitle, FooterDescription,
        SocialFacebookUrl, SocialTwitterUrl, SocialLinkedInUrl, SocialInstagramUrl,
        ShowFooter, FooterLayout, ShowPoweredByTracket, ShowPrivacyPolicy,
        ShowTermsCondition, MetaTitle, MetaDescription, MetaKeywords, OgImageUrl,
        CustomDomain, EnableCustomDomain, AdditionalSettings, IsDeleted,
        CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, SourceFrom, IsPublished
    FROM Tracket_Master_CareersSite WHERE SettingsId = @SettingsId;
END
"@

$addEditPattern = "(?s)CREATE\s+PROCEDURE\s+\[dbo\]\.\[Usp_AddEditCareersSettings\].*?FROM\s+Tracket_Master_CareersSite\s+WHERE\s+SettingsId\s+=\s+@SettingsId;"

if ($content -match $addEditPattern) {
    $content = [System.Text.RegularExpressions.Regex]::Replace($content, $addEditPattern, $newAddEditSp)
    Write-Output "Usp_AddEditCareersSettings successfully replaced in script.sql"
} else {
    Write-Output "Warning: Could not replace Usp_AddEditCareersSettings automatically via regex"
}

# Append Usp_PublishCareersSettings at the end of the script.sql file if it's not already there
$newPublishSp = @"

/****** Object:  StoredProcedure [dbo].[Usp_PublishCareersSettings] ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE OR ALTER PROCEDURE [dbo].[Usp_PublishCareersSettings]
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @DraftId BIGINT;
    DECLARE @PublishedId BIGINT;
    
    SELECT TOP 1 @DraftId = SettingsId FROM Tracket_Master_CareersSite WHERE IsPublished = 0 AND ISNULL(IsDeleted, 0) = 0 ORDER BY SettingsId DESC;
    SELECT TOP 1 @PublishedId = SettingsId FROM Tracket_Master_CareersSite WHERE IsPublished = 1 AND ISNULL(IsDeleted, 0) = 0 ORDER BY SettingsId DESC;
    
    IF @DraftId IS NULL
    BEGIN
        SELECT 404 AS StatusCode, 'Draft settings not found to publish' AS Message;
        RETURN;
    END
    
    IF @PublishedId IS NOT NULL
    BEGIN
        UPDATE p
        SET 
            p.CompanyName = d.CompanyName, p.CompanyTagline = d.CompanyTagline, p.CompanyDescription = d.CompanyDescription,
            p.CompanyEmail = d.CompanyEmail, p.CompanyPhone = d.CompanyPhone, p.CompanyAddress = d.CompanyAddress,
            p.CompanyCity = d.CompanyCity, p.CompanyState = d.CompanyState, p.CompanyCountry = d.CompanyCountry,
            p.CompanyZipCode = d.CompanyZipCode, p.PrimaryColor = d.PrimaryColor, p.SecondaryColor = d.SecondaryColor,
            p.AccentColor = d.AccentColor, p.TextColor = d.TextColor, p.BackgroundColor = d.BackgroundColor,
            p.LogoUrl = d.LogoUrl, p.CoverImageUrl = d.CoverImageUrl, p.FaviconUrl = d.FaviconUrl,
            p.HeaderTitle = d.HeaderTitle, p.HeaderSubtitle = d.HeaderSubtitle, p.HeroImageUrl = d.HeroImageUrl,
            p.HeroButtonText = d.HeroButtonText, p.HeroButtonUrl = d.HeroButtonUrl, p.HeaderLayoutId = d.HeaderLayoutId,
            p.ShowHeroSection = d.ShowHeroSection, p.ApplyButtonText = d.ApplyButtonText, p.ButtonStyle = d.ButtonStyle,
            p.JobsPerPage = d.JobsPerPage, p.ShowJobCount = d.ShowJobCount, p.ShowFilters = d.ShowFilters,
            p.DefaultSortBy = d.DefaultSortBy, p.AllowJobSearch = d.AllowJobSearch, p.JobLayoutStyle = d.JobLayoutStyle,
            p.ShowSalary = d.ShowSalary, p.ShowApplicants = d.ShowApplicants, p.FooterTitle = d.FooterTitle,
            p.FooterDescription = d.FooterDescription, p.SocialFacebookUrl = d.SocialFacebookUrl,
            p.SocialTwitterUrl = d.SocialTwitterUrl, p.SocialLinkedInUrl = d.SocialLinkedInUrl,
            p.SocialInstagramUrl = d.SocialInstagramUrl, p.ShowFooter = d.ShowFooter, p.FooterLayout = d.FooterLayout,
            p.ShowPoweredByTracket = d.ShowPoweredByTracket, p.ShowPrivacyPolicy = d.ShowPrivacyPolicy,
            p.ShowTermsCondition = d.ShowTermsCondition, p.MetaTitle = d.MetaTitle, p.MetaDescription = d.MetaDescription,
            p.MetaKeywords = d.MetaKeywords, p.OgImageUrl = d.OgImageUrl, p.CustomDomain = d.CustomDomain,
            p.EnableCustomDomain = d.EnableCustomDomain, p.AdditionalSettings = d.AdditionalSettings,
            p.UpdatedBy = d.UpdatedBy, p.UpdatedDate = GETDATE()
        FROM Tracket_Master_CareersSite p
        CROSS JOIN (SELECT * FROM Tracket_Master_CareersSite WHERE SettingsId = @DraftId) d
        WHERE p.SettingsId = @PublishedId;
    END
    ELSE
    BEGIN
        INSERT INTO Tracket_Master_CareersSite (
            CompanyName, CompanyTagline, CompanyDescription, CompanyEmail,
            CompanyPhone, CompanyAddress, CompanyCity, CompanyState, CompanyCountry,
            CompanyZipCode, PrimaryColor, SecondaryColor, AccentColor, TextColor,
            BackgroundColor, LogoUrl, CoverImageUrl, FaviconUrl, HeaderTitle,
            HeaderSubtitle, HeroImageUrl, HeroButtonText, HeroButtonUrl,
            HeaderLayoutId, ShowHeroSection, ApplyButtonText, ButtonStyle,
            JobsPerPage, ShowJobCount, ShowFilters, DefaultSortBy, AllowJobSearch,
            JobLayoutStyle, ShowSalary, ShowApplicants, FooterTitle,
            FooterDescription, SocialFacebookUrl, SocialTwitterUrl, SocialLinkedInUrl,
            SocialInstagramUrl, ShowFooter, FooterLayout, ShowPoweredByTracket,
            ShowPrivacyPolicy, ShowTermsCondition, MetaTitle, MetaDescription,
            MetaKeywords, OgImageUrl, CustomDomain, EnableCustomDomain,
            AdditionalSettings, CreatedBy, CreatedDate, SourceFrom, IsDeleted, IsPublished
        )
        SELECT 
            CompanyName, CompanyTagline, CompanyDescription, CompanyEmail,
            CompanyPhone, CompanyAddress, CompanyCity, CompanyState, CompanyCountry,
            CompanyZipCode, PrimaryColor, SecondaryColor, AccentColor, TextColor,
            BackgroundColor, LogoUrl, CoverImageUrl, FaviconUrl, HeaderTitle,
            HeaderSubtitle, HeroImageUrl, HeroButtonText, HeroButtonUrl,
            HeaderLayoutId, ShowHeroSection, ApplyButtonText, ButtonStyle,
            JobsPerPage, ShowJobCount, ShowFilters, DefaultSortBy, AllowJobSearch,
            JobLayoutStyle, ShowSalary, ShowApplicants, FooterTitle,
            FooterDescription, SocialFacebookUrl, SocialTwitterUrl, SocialLinkedInUrl,
            SocialInstagramUrl, ShowFooter, FooterLayout, ShowPoweredByTracket,
            ShowPrivacyPolicy, ShowTermsCondition, MetaTitle, MetaDescription,
            MetaKeywords, OgImageUrl, CustomDomain, EnableCustomDomain,
            AdditionalSettings, CreatedBy, GETDATE(), SourceFrom, 0, 1
        FROM Tracket_Master_CareersSite
        WHERE SettingsId = @DraftId;
        
        SET @PublishedId = SCOPE_IDENTITY();
    END
    
    SELECT 200 AS StatusCode, 'Career site published successfully' AS Message, @PublishedId AS NewId;
END
GO
"@

$content += $newPublishSp

# Save back in UTF-16LE (Unicode) to preserve original file format
Set-Content -Path $path -Value $content -Encoding Unicode
Write-Output "script.sql saved successfully with career site updates!"
