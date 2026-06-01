using Newtonsoft.Json;
using System.Text.Json.Serialization;

namespace JobRequirement.API.Models
{
    public class DeadlineRequest
    {
        [JsonProperty("id")]
        [JsonPropertyName("id")]
        public string? Guid { get; set; }
        [JsonProperty("deadlineId")]
        [JsonPropertyName("deadlineId")]
        public long DeadlineId { get; set; }
        [JsonProperty("title")]
        [JsonPropertyName("title")]
        public string Title { get; set; }
        [JsonProperty("deadlineDate")]
        [JsonPropertyName("deadlineDate")]
        public DateTime DeadlineDate { get; set; }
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
        [JsonProperty("relatedTo")]
        [JsonPropertyName("relatedTo")]
        public string RelatedTo { get; set; }
        [JsonProperty("candidateId")]
        [JsonPropertyName("candidateId")]
        public long? CandidateId { get; set; }
        [JsonProperty("jobId")]
        [JsonPropertyName("jobId")]
        public long? JobId { get; set; }
        [JsonProperty("employeeId")]
        [JsonPropertyName("employeeId")]
        public long? EmployeeId { get; set; }
        [JsonProperty("description")]
        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonProperty("userActionBy")]
        [JsonPropertyName("userActionBy")]
        public string UserActionBy { get; set; }
        [JsonProperty("sourceFrom")]
        [JsonPropertyName("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class DeadlineResponse
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        public long DeadlineId { get; set; }
        public string Title { get; set; }
        public DateTime DeadlineDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string StartTime { get; set; }
        public string EndTime { get; set; }
        public bool? IsAllDay { get; set; }
        public bool? IsMultiDay { get; set; }
        public string RepeatPattern { get; set; }
        public int? RepeatTypeId { get; set; }
        public string RelatedTo { get; set; }
        public int? RelatedToId { get; set; }
        public long? CandidateId { get; set; }
        public long? JobId { get; set; }
        public string JobName { get; set; }
        public long? EmployeeId { get; set; }
        public string Description { get; set; }
        public bool? IsDeleted { get; set; }
        public string CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public string CreatedFrom { get; set; }
        public string UpdatedFrom { get; set; }
        public string SourceFrom { get; set; }
        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; }
    }

    public class DeadlineLookupsDto
    {
        [JsonProperty("repeatTypes")]
        public List<LookupItemDto> RepeatTypes { get; set; }
        [JsonProperty("relatedToOptions")]
        public List<LookupItemDto> RelatedToOptions { get; set; }
        [JsonProperty("candidates")]
        public List<LookupItemDto> Candidates { get; set; }
        [JsonProperty("jobPositions")]
        public List<LookupItemDto> JobPositions { get; set; }
    }
}
