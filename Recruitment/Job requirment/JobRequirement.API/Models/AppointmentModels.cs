using Newtonsoft.Json;
using System.Text.Json.Serialization;

namespace JobRequirement.API.Models
{
    public class AppointmentRequest
    {
        [JsonProperty("id")]
        [JsonPropertyName("id")]
        public string Guid { get; set; }
        [JsonProperty("appointmentId")]
        [JsonPropertyName("appointmentId")]
        public long AppointmentId { get; set; }
        [JsonProperty("title")]
        [JsonPropertyName("title")]
        public string Title { get; set; }
        [JsonProperty("appointmentDate")]
        [JsonPropertyName("appointmentDate")]
        public DateTime AppointmentDate { get; set; }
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
        [JsonProperty("location")]
        [JsonPropertyName("location")]
        public string Location { get; set; }
        [JsonProperty("description")]
        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonProperty("userActionBy")]
        [JsonPropertyName("userActionBy")]
        public string UserActionBy { get; set; }
    }

    public class AppointmentResponse
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        public long AppointmentId { get; set; }
        public string Title { get; set; }
        public DateTime AppointmentDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string StartTime { get; set; }
        public string EndTime { get; set; }
        public bool? IsAllDay { get; set; }
        public bool? IsMultiDay { get; set; }
        public string RepeatPattern { get; set; }
        public long? CandidateId { get; set; }
        public long? JobId { get; set; }
        public string Location { get; set; }
        public string LocationName { get; set; }
        public string JobName { get; set; }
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

    public class AppointmentLookupsDto
    {
        [JsonProperty("repeatTypes")]
        public List<LookupItemDto> RepeatTypes { get; set; }
        [JsonProperty("locations")]
        public List<LookupItemDto> Locations { get; set; }
        [JsonProperty("candidates")]
        public List<LookupItemDto> Candidates { get; set; }
        [JsonProperty("jobPositions")]
        public List<LookupItemDto> JobPositions { get; set; }
    }
}
