using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class SystemSettingsRequestDTO
    {
        [JsonProperty("settingsId")]
        public long SettingsId { get; set; }

        [JsonProperty("newApplicationReceived")]
        public bool NewApplicationReceived { get; set; }

        [JsonProperty("interviewScheduled")]
        public bool InterviewScheduled { get; set; }

        [JsonProperty("offerStatusChanged")]
        public bool OfferStatusChanged { get; set; }

        [JsonProperty("candidateStageMoved")]
        public bool CandidateStageMoved { get; set; }

        [JsonProperty("jobPostingExpiringSoon")]
        public bool JobPostingExpiringSoon { get; set; }

        [JsonProperty("weeklyHiringSummary")]
        public bool WeeklyHiringSummary { get; set; }

        [JsonProperty("applicationReceivedConfirmation")]
        public bool ApplicationReceivedConfirmation { get; set; }

        [JsonProperty("interviewInvitation")]
        public bool InterviewInvitation { get; set; }

        [JsonProperty("rejectionNotification")]
        public bool RejectionNotification { get; set; }

        [JsonProperty("offerLetterDelivery")]
        public bool OfferLetterDelivery { get; set; }

        [JsonProperty("browserNotifications")]
        public bool BrowserNotifications { get; set; }

        [JsonProperty("mobilePush")]
        public bool MobilePush { get; set; }

        [JsonProperty("inAppNotifications")]
        public bool InAppNotifications { get; set; }

        [JsonProperty("createdBy")]
        public string CreatedBy { get; set; }

        [JsonProperty("updatedBy")]
        public string UpdatedBy { get; set; }

        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class SystemSettingsResponseDTO
    {
        [JsonProperty("settingsId")]
        public long SettingsId { get; set; }

        [JsonProperty("newApplicationReceived")]
        public bool NewApplicationReceived { get; set; }

        [JsonProperty("interviewScheduled")]
        public bool InterviewScheduled { get; set; }

        [JsonProperty("offerStatusChanged")]
        public bool OfferStatusChanged { get; set; }

        [JsonProperty("candidateStageMoved")]
        public bool CandidateStageMoved { get; set; }

        [JsonProperty("jobPostingExpiringSoon")]
        public bool JobPostingExpiringSoon { get; set; }

        [JsonProperty("weeklyHiringSummary")]
        public bool WeeklyHiringSummary { get; set; }

        [JsonProperty("applicationReceivedConfirmation")]
        public bool ApplicationReceivedConfirmation { get; set; }

        [JsonProperty("interviewInvitation")]
        public bool InterviewInvitation { get; set; }

        [JsonProperty("rejectionNotification")]
        public bool RejectionNotification { get; set; }

        [JsonProperty("offerLetterDelivery")]
        public bool OfferLetterDelivery { get; set; }

        [JsonProperty("browserNotifications")]
        public bool BrowserNotifications { get; set; }

        [JsonProperty("mobilePush")]
        public bool MobilePush { get; set; }

        [JsonProperty("inAppNotifications")]
        public bool InAppNotifications { get; set; }

        [JsonProperty("isDeleted")]
        public bool IsDeleted { get; set; }

        [JsonProperty("createdBy")]
        public string CreatedBy { get; set; }

        [JsonProperty("createdDate")]
        public DateTime? CreatedDate { get; set; }

        [JsonProperty("updatedBy")]
        public string UpdatedBy { get; set; }

        [JsonProperty("updatedDate")]
        public DateTime? UpdatedDate { get; set; }

        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
    }
}
