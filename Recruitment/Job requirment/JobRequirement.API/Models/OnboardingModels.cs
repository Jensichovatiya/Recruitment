using Newtonsoft.Json;
using System.Text.Json.Serialization;

namespace JobRequirement.API.Models
{
    public class OnboardingRequest
    {
        [JsonProperty("onboardingId")]
        [JsonPropertyName("onboardingId")]
        public long OnboardingId { get; set; }
        [JsonProperty("title")]
        [JsonPropertyName("title")]
        public string Title { get; set; }
        [JsonProperty("onboardingDate")]
        [JsonPropertyName("onboardingDate")]
        public DateTime OnboardingDate { get; set; }
        [JsonProperty("endDate")]
        [JsonPropertyName("endDate")]
        public DateTime? EndDate { get; set; }
        [JsonProperty("startTime")]
        [JsonPropertyName("startTime")]
        public string StartTime { get; set; }
        [JsonProperty("endTime")]
        [JsonPropertyName("endTime")]
        public string EndTime { get; set; }
        [JsonProperty("isAllDay")]
        [JsonPropertyName("isAllDay")]
        public bool? IsAllDay { get; set; }
        [JsonProperty("isMultiDay")]
        [JsonPropertyName("isMultiDay")]
        public bool? IsMultiDay { get; set; }
        [JsonProperty("repeatPattern")]
        [JsonPropertyName("repeatPattern")]
        public string RepeatPattern { get; set; }
        [JsonProperty("candidateId")]
        [JsonPropertyName("candidateId")]
        public long? CandidateId { get; set; }
        [JsonProperty("jobId")]
        [JsonPropertyName("jobId")]
        public long? JobId { get; set; }
        [JsonProperty("departmentName")]
        [JsonPropertyName("departmentName")]
        public string DepartmentName { get; set; }
        [JsonProperty("description")]
        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonProperty("userActionBy")]
        [JsonPropertyName("userActionBy")]
        public string UserActionBy { get; set; }
    }

    public class OnboardingResponse
    {
        public long OnboardingId { get; set; }
        public string Title { get; set; }
        public DateTime OnboardingDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string StartTime { get; set; }
        public string EndTime { get; set; }
        public bool? IsAllDay { get; set; }
        public bool? IsMultiDay { get; set; }
        public string RepeatPattern { get; set; }
        public long? CandidateId { get; set; }
        public long? JobId { get; set; }
        public string JobName { get; set; }
        public string DepartmentName { get; set; }
        public string Description { get; set; }
        public bool? IsDeleted { get; set; }
        public string CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public string CreatedFrom { get; set; }
        public string UpdatedFrom { get; set; }
        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; }
    }

    public class OnboardingLookupsDto
    {
        [JsonProperty("repeatTypes")]
        public List<LookupItemDto> RepeatTypes { get; set; }
        [JsonProperty("newHires")]
        public List<LookupItemDto> NewHires { get; set; }
        [JsonProperty("departments")]
        public List<LookupItemDto> Departments { get; set; }
        [JsonProperty("candidates")]
        public List<LookupItemDto> Candidates { get; set; }
        [JsonProperty("jobPositions")]
        public List<LookupItemDto> JobPositions { get; set; }
    }
}
