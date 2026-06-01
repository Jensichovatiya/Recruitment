using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class StageRequest
    {
        [JsonProperty("stageId")]
        public long StageId { get; set; }
        [JsonProperty("stageName")]
        public string StageName { get; set; }
        [JsonProperty("colorCode")]
        public string ColorCode { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
        [JsonProperty("slaHours")]
        public int? SlaHours { get; set; }
        [JsonProperty("autoRejectDays")]
        public int? AutoRejectDays { get; set; }
        [JsonProperty("requireQuizAssessment")]
        public bool? RequireQuizAssessment { get; set; }
        [JsonProperty("requireInterview")]
        public bool? RequireInterview { get; set; }
        [JsonProperty("requireApproval")]
        public bool? RequireApproval { get; set; }
        [JsonProperty("autoSendEmail")]
        public bool? AutoSendEmail { get; set; }
        [JsonProperty("notifyTeam")]
        public bool? NotifyTeam { get; set; }
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class StageResponse
    {
        public long StageId { get; set; }
        public string StageName { get; set; }
        public string ColorCode { get; set; }
        public int? SlaHours { get; set; }
        public int? AutoRejectDays { get; set; }
        public bool? RequireQuizAssessment { get; set; }
        public bool? RequireInterview { get; set; }
        public bool? RequireApproval { get; set; }
        public bool? AutoSendEmail { get; set; }
        public bool? NotifyTeam { get; set; }
        public bool? IsDeleted { get; set; }
        public string CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public string CreatedFrom { get; set; }
        public string UpdatedFrom { get; set; }
        public string Description { get; set; }
        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; }
    }
}
