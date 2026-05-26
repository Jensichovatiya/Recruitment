
-- Ensure Usp_GetCareersSettings returns TWO tables as expected by the Service
IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Usp_GetCareersSettings]') AND type in (N'P', N'PC'))
DROP PROCEDURE [dbo].[Usp_GetCareersSettings]
GO

CREATE PROCEDURE [dbo].[Usp_GetCareersSettings]
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Table 0: Result Status (Required by CareerSiteService.cs line 79)
    SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

    -- Table 1: Settings Data (Required by CareerSiteService.cs line 82)
    SELECT 
        SettingsId,
        CompanyName,
        CompanyTagline,
        CompanyDescription,
        CompanyEmail,
        CompanyPhone,
        CompanyAddress,
        CompanyCity,
        CompanyState,
        CompanyCountry,
        CompanyZipCode,
        PrimaryColor,
        SecondaryColor,
        AccentColor,
        TextColor,
        BackgroundColor,
        LogoUrl,
        CoverImageUrl,
        FaviconUrl,
        HeaderTitle,
        HeaderSubtitle,
        HeroImageUrl,
        HeroButtonText,
        HeroButtonUrl,
        ShowHeroSection,
        HeaderLayoutId,
        ApplyButtonText,
        ButtonStyle,
        JobsPerPage,
        ShowJobCount,
        ShowFilters,
        DefaultSortBy,
        AllowJobSearch,
        JobLayoutStyle,
        ShowSalary,
        ShowApplicants,
        FooterTitle,
        FooterDescription,
        SocialFacebookUrl,
        SocialTwitterUrl,
        SocialLinkedInUrl,
        SocialInstagramUrl,
        ShowFooter,
        FooterLayout,
        ShowPoweredByTracket,
        ShowPrivacyPolicy,
        ShowTermsCondition,
        EnableCustomDomain,
        SourceFrom,
        MetaTitle,
        MetaDescription,
        MetaKeywords,
        OgImageUrl,
        CustomDomain,
        AdditionalSettings,
        IsDeleted,
        CreatedBy,
        CreatedDate,
        UpdatedBy,
        UpdatedDate
    FROM Tracket_Master_CareersSite
    WHERE ISNULL(IsDeleted, 0) = 0
    ORDER BY SettingsId DESC;
END
GO
