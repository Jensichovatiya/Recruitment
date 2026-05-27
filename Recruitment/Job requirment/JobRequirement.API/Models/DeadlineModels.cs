using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class DeadlineRequest
    {
        [JsonProperty("id")]
        public string? Guid { get; set; }
        [JsonProperty("deadlineId")]
        public long DeadlineId { get; set; }
        [JsonProperty("title")]
        public string Title { get; set; }
        [JsonProperty("deadlineDate")]
        public DateTime DeadlineDate { get; set; }
        [JsonProperty("startTime")]
        public string StartTime { get; set; }
        [JsonProperty("endTime")]
        public string EndTime { get; set; }
        [JsonProperty("isAllDay")]
        public bool? IsAllDay { get; set; }
        [JsonProperty("isMultiDay")]
        public bool? IsMultiDay { get; set; }
        [JsonProperty("repeatPattern")]
        public string RepeatPattern { get; set; }
        [JsonProperty("relatedTo")]
        public string RelatedTo { get; set; }
        [JsonProperty("candidateId")]
        public long? CandidateId { get; set; }
        [JsonProperty("employeeId")]
        public long? EmployeeId { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class DeadlineResponse
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        public long DeadlineId { get; set; }
        public string Title { get; set; }
        public DateTime DeadlineDate { get; set; }
        public string StartTime { get; set; }
        public string EndTime { get; set; }
        public bool? IsAllDay { get; set; }
        public bool? IsMultiDay { get; set; }
        public string RepeatPattern { get; set; }
        public int? RepeatTypeId { get; set; }
        public string RelatedTo { get; set; }
        public int? RelatedToId { get; set; }
        public long? CandidateId { get; set; }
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
    }
}
