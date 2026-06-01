using System;
using System.Collections.Generic;
using Newtonsoft.Json;
using System.Text.Json.Serialization;

namespace JobRequirement.API.Models
{
    public class CareersSettingsRequest
    {
        [JsonProperty("settingsId")]
        [JsonPropertyName("settingsId")]
        public long SettingsId { get; set; }

        [JsonProperty("companyName")]
        [JsonPropertyName("companyName")]
        public string CompanyName { get; set; }

        [JsonProperty("tagline")]
        [JsonPropertyName("tagline")]
        public string CompanyTagline { get; set; }

        [JsonProperty("about")]
        [JsonPropertyName("about")]
        public string CompanyDescription { get; set; }

        [JsonProperty("email")]
        [JsonPropertyName("email")]
        public string CompanyEmail { get; set; }

        [JsonProperty("phone")]
        [JsonPropertyName("phone")]
        public string CompanyPhone { get; set; }

        [JsonProperty("address")]
        [JsonPropertyName("address")]
        public string CompanyAddress { get; set; }

        [JsonProperty("city")]
        [JsonPropertyName("city")]
        public string CompanyCity { get; set; }

        [JsonProperty("state")]
        [JsonPropertyName("state")]
        public string CompanyState { get; set; }

        [JsonProperty("country")]
        [JsonPropertyName("country")]
        public string CompanyCountry { get; set; }

        [JsonProperty("zipCode")]
        [JsonPropertyName("zipCode")]
        public string CompanyZipCode { get; set; }

        [JsonProperty("primaryColor")]
        [JsonPropertyName("primaryColor")]
        public string PrimaryColor { get; set; }

        [JsonProperty("secondaryColor")]
        [JsonPropertyName("secondaryColor")]
        public string SecondaryColor { get; set; }

        [JsonProperty("accentColor")]
        [JsonPropertyName("accentColor")]
        public string AccentColor { get; set; }

        [JsonProperty("textColor")]
        [JsonPropertyName("textColor")]
        public string TextColor { get; set; }

        [JsonProperty("bgColor")]
        [JsonPropertyName("bgColor")]
        public string BackgroundColor { get; set; }

        [JsonProperty("logoUrl")]
        [JsonPropertyName("logoUrl")]
        public string LogoUrl { get; set; }

        [JsonProperty("coverUrl")]
        [JsonPropertyName("coverUrl")]
        public string CoverImageUrl { get; set; }

        [JsonProperty("faviconUrl")]
        [JsonPropertyName("faviconUrl")]
        public string FaviconUrl { get; set; }

        [JsonProperty("headerTitle")]
        [JsonPropertyName("headerTitle")]
        public string HeaderTitle { get; set; }

        [JsonProperty("headerSubtitle")]
        [JsonPropertyName("headerSubtitle")]
        public string HeaderSubtitle { get; set; }

        [JsonProperty("heroImageUrl")]
        [JsonPropertyName("heroImageUrl")]
        public string HeroImageUrl { get; set; }

        [JsonProperty("heroButtonText")]
        [JsonPropertyName("heroButtonText")]
        public string HeroButtonText { get; set; }

        [JsonProperty("heroButtonUrl")]
        [JsonPropertyName("heroButtonUrl")]
        public string HeroButtonUrl { get; set; }

        [JsonProperty("headerLayout")]
        [JsonPropertyName("headerLayout")]
        public int HeaderLayoutId { get; set; }

        [JsonProperty("showHero")]
        [JsonPropertyName("showHero")]
        public bool ShowHeroSection { get; set; }

        [JsonProperty("applyBtnText")]
        [JsonPropertyName("applyBtnText")]
        public string ApplyButtonText { get; set; }

        [JsonProperty("applyBtnStyle")]
        [JsonPropertyName("applyBtnStyle")]
        public string ButtonStyle { get; set; }
 
        [JsonProperty("jobsPerPage")]
        [JsonPropertyName("jobsPerPage")]
        public int JobsPerPage { get; set; }

        [JsonProperty("showJobCount")]
        [JsonPropertyName("showJobCount")]
        public bool ShowJobCount { get; set; }

        [JsonProperty("showFilters")]
        [JsonPropertyName("showFilters")]
        public bool ShowFilters { get; set; }

        [JsonProperty("showDeptFilter")]
        [JsonPropertyName("showDeptFilter")]
        public bool ShowDeptFilter { get; set; }

        [JsonProperty("showLocationFilter")]
        [JsonPropertyName("showLocationFilter")]
        public bool ShowLocationFilter { get; set; }

        [JsonProperty("defaultSortBy")]
        [JsonPropertyName("defaultSortBy")]
        public string DefaultSortBy { get; set; }

        [JsonProperty("showSearch")]
        [JsonPropertyName("showSearch")]
        public bool AllowJobSearch { get; set; }

        [JsonProperty("jobListLayout")]
        [JsonPropertyName("jobListLayout")]
        public string JobLayoutStyle { get; set; }

        [JsonProperty("layoutStyleId")]
        [JsonPropertyName("layoutStyleId")]
        public int LayoutStyleId { get; set; }

        [JsonProperty("showSalary")]
        [JsonPropertyName("showSalary")]
        public bool ShowSalary { get; set; }

        [JsonProperty("showApplicants")]
        [JsonPropertyName("showApplicants")]
        public bool ShowApplicants { get; set; }
 
        [JsonProperty("footerTitle")]
        [JsonPropertyName("footerTitle")]
        public string FooterTitle { get; set; }

        [JsonProperty("footerDescription")]
        [JsonPropertyName("footerDescription")]
        public string FooterDescription { get; set; }

        [JsonProperty("socialFacebookUrl")]
        [JsonPropertyName("socialFacebookUrl")]
        public string SocialFacebookUrl { get; set; }

        [JsonProperty("socialTwitterUrl")]
        [JsonPropertyName("socialTwitterUrl")]
        public string SocialTwitterUrl { get; set; }

        [JsonProperty("socialLinkedInUrl")]
        [JsonPropertyName("socialLinkedInUrl")]
        public string SocialLinkedInUrl { get; set; }

        [JsonProperty("socialInstagramUrl")]
        [JsonPropertyName("socialInstagramUrl")]
        public string SocialInstagramUrl { get; set; }

        [JsonProperty("showFooter")]
        [JsonPropertyName("showFooter")]
        public bool ShowFooter { get; set; }

        [JsonProperty("footerLayout")]
        [JsonPropertyName("footerLayout")]
        public string FooterLayout { get; set; }

        [JsonProperty("showPoweredBy")]
        [JsonPropertyName("showPoweredBy")]
        public bool ShowPoweredByTracket { get; set; }

        [JsonProperty("showPrivacyLink")]
        [JsonPropertyName("showPrivacyLink")]
        public bool ShowPrivacyPolicy { get; set; }

        [JsonProperty("showTermsLink")]
        [JsonPropertyName("showTermsLink")]
        public bool ShowTermsCondition { get; set; }

        [JsonProperty("metaTitle")]
        [JsonPropertyName("metaTitle")]
        public string MetaTitle { get; set; }

        [JsonProperty("metaDescription")]
        [JsonPropertyName("metaDescription")]
        public string MetaDescription { get; set; }

        [JsonProperty("metaKeywords")]
        [JsonPropertyName("metaKeywords")]
        public string MetaKeywords { get; set; }

        [JsonProperty("ogImageUrl")]
        [JsonPropertyName("ogImageUrl")]
        public string OgImageUrl { get; set; }

        [JsonProperty("customDomain")]
        [JsonPropertyName("customDomain")]
        public string CustomDomain { get; set; }

        [JsonProperty("enableCustomDomain")]
        [JsonPropertyName("enableCustomDomain")]
        public bool EnableCustomDomain { get; set; }

        [JsonProperty("additionalSettings")]
        [JsonPropertyName("additionalSettings")]
        public object AdditionalSettings { get; set; }

        [JsonProperty("userActionBy")]
        [JsonPropertyName("userActionBy")]
        public string UserActionBy { get; set; } = "Admin";

        [JsonProperty("sourceFrom")]
        [JsonPropertyName("sourceFrom")]
        public string SourceFrom { get; set; } = "Web";
    }

    public class CareersSettingsResponse
    {
        [JsonProperty("settingsId")]
        [JsonPropertyName("settingsId")]
        public long SettingsId { get; set; }

        [JsonProperty("companyName")]
        [JsonPropertyName("companyName")]
        public string CompanyName { get; set; }

        [JsonProperty("tagline")]
        [JsonPropertyName("tagline")]
        public string CompanyTagline { get; set; }

        [JsonProperty("about")]
        [JsonPropertyName("about")]
        public string CompanyDescription { get; set; }

        [JsonProperty("email")]
        [JsonPropertyName("email")]
        public string CompanyEmail { get; set; }

        [JsonProperty("phone")]
        [JsonPropertyName("phone")]
        public string CompanyPhone { get; set; }

        [JsonProperty("address")]
        [JsonPropertyName("address")]
        public string CompanyAddress { get; set; }

        [JsonProperty("city")]
        [JsonPropertyName("city")]
        public string CompanyCity { get; set; }

        [JsonProperty("state")]
        [JsonPropertyName("state")]
        public string CompanyState { get; set; }

        [JsonProperty("country")]
        [JsonPropertyName("country")]
        public string CompanyCountry { get; set; }

        [JsonProperty("zipCode")]
        [JsonPropertyName("zipCode")]
        public string CompanyZipCode { get; set; }

        [JsonProperty("primaryColor")]
        [JsonPropertyName("primaryColor")]
        public string PrimaryColor { get; set; }

        [JsonProperty("secondaryColor")]
        [JsonPropertyName("secondaryColor")]
        public string SecondaryColor { get; set; }

        [JsonProperty("accentColor")]
        [JsonPropertyName("accentColor")]
        public string AccentColor { get; set; }

        [JsonProperty("textColor")]
        [JsonPropertyName("textColor")]
        public string TextColor { get; set; }

        [JsonProperty("bgColor")]
        [JsonPropertyName("bgColor")]
        public string BackgroundColor { get; set; }

        [JsonProperty("logoUrl")]
        [JsonPropertyName("logoUrl")]
        public string LogoUrl { get; set; }

        [JsonProperty("coverUrl")]
        [JsonPropertyName("coverUrl")]
        public string CoverImageUrl { get; set; }

        [JsonProperty("faviconUrl")]
        [JsonPropertyName("faviconUrl")]
        public string FaviconUrl { get; set; }

        [JsonProperty("headerTitle")]
        [JsonPropertyName("headerTitle")]
        public string HeaderTitle { get; set; }

        [JsonProperty("headerSubtitle")]
        [JsonPropertyName("headerSubtitle")]
        public string HeaderSubtitle { get; set; }

        [JsonProperty("heroImageUrl")]
        [JsonPropertyName("heroImageUrl")]
        public string HeroImageUrl { get; set; }

        [JsonProperty("heroButtonText")]
        [JsonPropertyName("heroButtonText")]
        public string HeroButtonText { get; set; }

        [JsonProperty("heroButtonUrl")]
        [JsonPropertyName("heroButtonUrl")]
        public string HeroButtonUrl { get; set; }

        [JsonProperty("headerLayout")]
        [JsonPropertyName("headerLayout")]
        public int HeaderLayoutId { get; set; }

        [JsonProperty("showHero")]
        [JsonPropertyName("showHero")]
        public bool ShowHeroSection { get; set; }

        [JsonProperty("applyBtnText")]
        [JsonPropertyName("applyBtnText")]
        public string ApplyButtonText { get; set; }

        [JsonProperty("applyBtnStyle")]
        [JsonPropertyName("applyBtnStyle")]
        public string ButtonStyle { get; set; }

        [JsonProperty("jobsPerPage")]
        [JsonPropertyName("jobsPerPage")]
        public int JobsPerPage { get; set; }

        [JsonProperty("showJobCount")]
        [JsonPropertyName("showJobCount")]
        public bool ShowJobCount { get; set; }

        [JsonProperty("showFilters")]
        [JsonPropertyName("showFilters")]
        public bool ShowFilters { get; set; }

        [JsonProperty("showDeptFilter")]
        [JsonPropertyName("showDeptFilter")]
        public bool ShowDeptFilter { get; set; }

        [JsonProperty("showLocationFilter")]
        [JsonPropertyName("showLocationFilter")]
        public bool ShowLocationFilter { get; set; }

        [JsonProperty("defaultSortBy")]
        [JsonPropertyName("defaultSortBy")]
        public string DefaultSortBy { get; set; }

        [JsonProperty("showSearch")]
        [JsonPropertyName("showSearch")]
        public bool AllowJobSearch { get; set; }

        [JsonProperty("jobListLayout")]
        [JsonPropertyName("jobListLayout")]
        public string JobLayoutStyle { get; set; }

        [JsonProperty("layoutStyleId")]
        [JsonPropertyName("layoutStyleId")]
        public int LayoutStyleId { get; set; }

        [JsonProperty("showSalary")]
        [JsonPropertyName("showSalary")]
        public bool ShowSalary { get; set; }

        [JsonProperty("showApplicants")]
        [JsonPropertyName("showApplicants")]
        public bool ShowApplicants { get; set; }

        [JsonProperty("footerTitle")]
        [JsonPropertyName("footerTitle")]
        public string FooterTitle { get; set; }

        [JsonProperty("footerDescription")]
        [JsonPropertyName("footerDescription")]
        public string FooterDescription { get; set; }

        [JsonProperty("socialFacebookUrl")]
        [JsonPropertyName("socialFacebookUrl")]
        public string SocialFacebookUrl { get; set; }

        [JsonProperty("socialTwitterUrl")]
        [JsonPropertyName("socialTwitterUrl")]
        public string SocialTwitterUrl { get; set; }

        [JsonProperty("socialLinkedInUrl")]
        [JsonPropertyName("socialLinkedInUrl")]
        public string SocialLinkedInUrl { get; set; }

        [JsonProperty("socialInstagramUrl")]
        [JsonPropertyName("socialInstagramUrl")]
        public string SocialInstagramUrl { get; set; }

        [JsonProperty("showFooter")]
        [JsonPropertyName("showFooter")]
        public bool ShowFooter { get; set; }

        [JsonProperty("footerLayout")]
        [JsonPropertyName("footerLayout")]
        public string FooterLayout { get; set; }

        [JsonProperty("showPoweredBy")]
        [JsonPropertyName("showPoweredBy")]
        public bool ShowPoweredByTracket { get; set; }

        [JsonProperty("showPrivacyLink")]
        [JsonPropertyName("showPrivacyLink")]
        public bool ShowPrivacyPolicy { get; set; }

        [JsonProperty("showTermsLink")]
        [JsonPropertyName("showTermsLink")]
        public bool ShowTermsCondition { get; set; }

        [JsonProperty("metaTitle")]
        [JsonPropertyName("metaTitle")]
        public string MetaTitle { get; set; }

        [JsonProperty("metaDescription")]
        [JsonPropertyName("metaDescription")]
        public string MetaDescription { get; set; }

        [JsonProperty("metaKeywords")]
        [JsonPropertyName("metaKeywords")]
        public string MetaKeywords { get; set; }

        [JsonProperty("ogImageUrl")]
        [JsonPropertyName("ogImageUrl")]
        public string OgImageUrl { get; set; }

        [JsonProperty("customDomain")]
        [JsonPropertyName("customDomain")]
        public string CustomDomain { get; set; }

        [JsonProperty("enableCustomDomain")]
        [JsonPropertyName("enableCustomDomain")]
        public bool EnableCustomDomain { get; set; }

        [JsonProperty("additionalSettings")]
        [JsonPropertyName("additionalSettings")]
        public object AdditionalSettings { get; set; }

        [JsonProperty("isDeleted")]
        [JsonPropertyName("isDeleted")]
        public bool? IsDeleted { get; set; }

        [JsonProperty("createdBy")]
        [JsonPropertyName("createdBy")]
        public string CreatedBy { get; set; }

        [JsonProperty("createdDate")]
        [JsonPropertyName("createdDate")]
        public DateTime? CreatedDate { get; set; }

        [JsonProperty("updatedBy")]
        [JsonPropertyName("updatedBy")]
        public string UpdatedBy { get; set; }

        [JsonProperty("updatedDate")]
        [JsonPropertyName("updatedDate")]
        public DateTime? UpdatedDate { get; set; }

        [JsonProperty("sourceFrom")]
        [JsonPropertyName("sourceFrom")]
        public string SourceFrom { get; set; }

        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; }
    }

    public class CareerSiteLookupsDto
    {
        [JsonProperty("headerLayouts")]
        [JsonPropertyName("headerLayouts")]
        public List<LookupItemDto> HeaderLayouts { get; set; }

        [JsonProperty("layoutStyles")]
        [JsonPropertyName("layoutStyles")]
        public List<LookupItemDto> LayoutStyles { get; set; }
    }
}
