using Newtonsoft.Json;
using System.Text.Json.Serialization;

namespace JobRequirement.API.Models
{
    public class TodoRequest
    {
        [JsonProperty("todoId")]
        [JsonPropertyName("todoId")]
        public long TodoId { get; set; }
        [JsonProperty("title")]
        [JsonPropertyName("title")]
        public string Title { get; set; }
        [JsonProperty("todoDate")]
        [JsonPropertyName("todoDate")]
        public DateTime TodoDate { get; set; }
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
        [JsonProperty("priority")]
        [JsonPropertyName("priority")]
        public string Priority { get; set; }
        [JsonProperty("candidateId")]
        [JsonPropertyName("candidateId")]
        public long? CandidateId { get; set; }
        [JsonProperty("relatedJobId")]
        [JsonPropertyName("relatedJobId")]
        public long? RelatedJobId { get; set; }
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

    public class TodoResponse
    {
        [JsonProperty("todoId")]
        public long TodoId { get; set; }
        [JsonProperty("title")]
        public string Title { get; set; }
        [JsonProperty("todoDate")]
        public DateTime TodoDate { get; set; }
        [JsonProperty("endDate")]
        public DateTime? EndDate { get; set; }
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
        [JsonProperty("priority")]
        public string Priority { get; set; }
        [JsonProperty("candidateId")]
        public long? CandidateId { get; set; }
        [JsonProperty("relatedJobId")]
        public long? RelatedJobId { get; set; }
        [JsonProperty("jobName")]
        public string JobName { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
        [JsonProperty("isDeleted")]
        public bool? IsDeleted { get; set; }
        [JsonProperty("createdBy")]
        public string CreatedBy { get; set; }
        [JsonProperty("createdDate")]
        public DateTime? CreatedDate { get; set; }
        [JsonProperty("updatedBy")]
        public string UpdatedBy { get; set; }
        [JsonProperty("updatedDate")]
        public DateTime? UpdatedDate { get; set; }
        [JsonProperty("createdFrom")]
        public string CreatedFrom { get; set; }
        [JsonProperty("updatedFrom")]
        public string UpdatedFrom { get; set; }
        [JsonProperty("resultStatus")]
        public int ResultStatus { get; set; }
        [JsonProperty("resultMessage")]
        public string ResultMessage { get; set; }

        [JsonProperty("repeatTypes")]
        public List<LookupItemDto> RepeatTypes { get; set; }
        [JsonProperty("priorities")]
        public List<LookupItemDto> Priorities { get; set; }
        [JsonProperty("jobs")]
        public List<LookupItemDto> Jobs { get; set; }
    }

    public class TodoLookupsDto
    {
        [JsonProperty("repeatTypes")]
        public List<LookupItemDto> RepeatTypes { get; set; }
        [JsonProperty("priorities")]
        public List<LookupItemDto> Priorities { get; set; }
        [JsonProperty("jobs")]
        public List<LookupItemDto> Jobs { get; set; }
        [JsonProperty("candidates")]
        public List<LookupItemDto> Candidates { get; set; }
    }
}
