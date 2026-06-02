using Newtonsoft.Json;
using System.Text.RegularExpressions;
using System.Text.Json.Serialization;

namespace JobRequirement.API.Models
{
    public class InterviewRequest
    {
        [JsonProperty("id")]
        [JsonPropertyName("id")]
        public string Guid { get; set; }
        [JsonProperty("interviewId")]
        [JsonPropertyName("interviewId")]
        public long InterviewId { get; set; }

        [JsonProperty("title")]
        [JsonPropertyName("title")]
        public string Title { get; set; }

        [JsonProperty("interviewDate")]
        [JsonPropertyName("interviewDate")]
        public DateTime InterviewDate { get; set; }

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

        [JsonProperty("interviewerId")]
        [JsonPropertyName("interviewerId")]
        public long? InterviewerId { get; set; }

        [JsonProperty("location")]
        [JsonPropertyName("location")]
        public string Location { get; set; }

        [JsonProperty("description")]
        [JsonPropertyName("description")]
        public string Description { get; set; }

        [JsonProperty("userActionBy")]
        [JsonPropertyName("userActionBy")]
        public string UserActionBy { get; set; }

        [JsonProperty("sourceFrom")]
        [JsonPropertyName("sourceFrom")]
        public string SourceFrom { get; set; }

        [JsonProperty("updatedFrom")]
        [JsonPropertyName("updatedFrom")]
        public string UpdatedFrom { get; set; }
    }

    public class InterviewResponse
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        [JsonProperty("interviewId")]
        public long InterviewId { get; set; }
        [JsonProperty("title")]
        public string Title { get; set; }
        [JsonProperty("interviewDate")]
        public DateTime InterviewDate { get; set; }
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
        [JsonProperty("candidateId")]
        public long? CandidateId { get; set; }
        [JsonProperty("jobId")]
        public long? JobId { get; set; }
        [JsonProperty("interviewerId")]
        public long? InterviewerId { get; set; }
        [JsonProperty("interviewerName")]
        public string InterviewerName { get; set; }
        [JsonProperty("jobName")]
        public string JobName { get; set; }
        [JsonProperty("location")]
        public string Location { get; set; }
        [JsonProperty("locationName")]
        public string LocationName { get; set; }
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
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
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
        [JsonProperty("locations")]
        public List<LookupItemDto> Locations { get; set; }
        [JsonProperty("candidates")]
        public List<LookupItemDto> Candidates { get; set; }
        [JsonProperty("jobs")]
        public List<LookupItemDto> Jobs { get; set; }
    }

    public class InterviewLookupsDto
    {
        [JsonProperty("repeatTypes")]
        public List<LookupItemDto> RepeatTypes { get; set; }
        [JsonProperty("locations")]
        public List<LookupItemDto> Locations { get; set; }
        [JsonProperty("candidates")]
        public List<LookupItemDto> Candidates { get; set; }
        [JsonProperty("jobs")]
        public List<LookupItemDto> Jobs { get; set; }
        [JsonProperty("interviewers")]
        public List<LookupItemDto> Interviewers { get; set; }
    }
}
