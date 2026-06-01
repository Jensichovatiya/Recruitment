using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class MeetingRequest
    {
        [JsonProperty("meetingId")]
        public long MeetingId { get; set; }
        [JsonProperty("title")]
        public string Title { get; set; }
        [JsonProperty("meetingDate")]
        public DateTime MeetingDate { get; set; }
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
        [JsonProperty("attendees")]
        public string Attendees { get; set; }
        [JsonProperty("meetingLink")]
        public string MeetingLink { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
    }

    public class MeetingResponse
    {
        public long MeetingId { get; set; }
        public string Title { get; set; }
        public DateTime MeetingDate { get; set; }
        public string StartTime { get; set; }
        public string EndTime { get; set; }
        public bool? IsAllDay { get; set; }
        public bool? IsMultiDay { get; set; }
        public string RepeatPattern { get; set; }
        public string Attendees { get; set; }
        public string MeetingLink { get; set; }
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

    public class MeetingLookupsDto
    {
        [JsonProperty("repeatTypes")]
        public List<LookupItemDto> RepeatTypes { get; set; }
    }
}
