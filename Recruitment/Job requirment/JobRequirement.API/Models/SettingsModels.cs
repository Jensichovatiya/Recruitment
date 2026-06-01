using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class SettingsRequest
    {
        [JsonProperty("settingsId")]
        public long SettingsId { get; set; }
        
        [JsonProperty("organizationName")]
        public string OrganizationName { get; set; }
        
        [JsonProperty("industry")]
        public string Industry { get; set; }
        
        [JsonProperty("primaryContactEmail")]
        public string PrimaryContactEmail { get; set; }
        
        [JsonProperty("defaultCurrency")]
        public string DefaultCurrency { get; set; }
        
        [JsonProperty("defaultTimezone")]
        public string DefaultTimezone { get; set; }
        
        [JsonProperty("dateFormat")]
        public string DateFormat { get; set; }
        
        [JsonProperty("enableTalentPool")]
        public bool EnableTalentPool { get; set; }
        
        [JsonProperty("requireApprovalForJobPosting")]
        public bool RequireApprovalForJobPosting { get; set; }
        
        [JsonProperty("autoRejectBelowScore")]
        public bool AutoRejectBelowScore { get; set; }
        
        [JsonProperty("enableOfferLetterGeneration")]
        public bool EnableOfferLetterGeneration { get; set; }
        
        [JsonProperty("enableOnboardingChecklist")]
        public bool EnableOnboardingChecklist { get; set; }
        
        [JsonProperty("companyTagline")]
        public string CompanyTagline { get; set; }
        
        [JsonProperty("primaryBrandColor")]
        public string PrimaryBrandColor { get; set; }
        
        [JsonProperty("aboutUs")]
        public string AboutUs { get; set; }
        
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
        
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class SettingsResponse
    {
        public long SettingsId { get; set; }
        
        public string OrganizationName { get; set; }
        
        public string Industry { get; set; }
        
        public string PrimaryContactEmail { get; set; }
        
        public string DefaultCurrency { get; set; }
        
        public string DefaultTimezone { get; set; }
        
        public string DateFormat { get; set; }
        
        public bool EnableTalentPool { get; set; }
        
        public bool RequireApprovalForJobPosting { get; set; }
        
        public bool AutoRejectBelowScore { get; set; }
        
        public bool EnableOfferLetterGeneration { get; set; }
        
        public bool EnableOnboardingChecklist { get; set; }
        
        public string CompanyTagline { get; set; }
        
        public string PrimaryBrandColor { get; set; }
        
        public string AboutUs { get; set; }
        
        public bool IsDeleted { get; set; }
        
        public string CreatedBy { get; set; }
        
        public DateTime? CreatedDate { get; set; }
        
        public string UpdatedBy { get; set; }
        
        public DateTime? UpdatedDate { get; set; }
        
        public string CreatedFrom { get; set; }
        
        public string UpdatedFrom { get; set; }
    }
}
