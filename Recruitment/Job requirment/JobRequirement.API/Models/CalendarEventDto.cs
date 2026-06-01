using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class CalendarEventDto
    {
        [JsonProperty("id")]
        public string Id { get; set; }

        [JsonProperty("title")]
        public string Title { get; set; }

        [JsonProperty("startDateTime")]
        public DateTime StartDateTime { get; set; }

        [JsonProperty("endDateTime")]
        public DateTime? EndDateTime { get; set; }

        [JsonProperty("categoryType")]
        public string CategoryType { get; set; }

        [JsonProperty("colorCode")]
        public string ColorCode { get; set; }

        [JsonProperty("editUrl")]
        public string EditUrl { get; set; }

        [JsonProperty("description")]
        public string Description { get; set; }

        [JsonProperty("meetingLink")]
        public string MeetingLink { get; set; }

        [JsonProperty("location")]
        public string Location { get; set; }

        [JsonProperty("allDay")]
        public bool AllDay { get; set; }

        [JsonProperty("candidateId")]
        public long? CandidateId { get; set; }

        [JsonProperty("jobId")]
        public long? JobId { get; set; }
    }

    public class EventCategoryDto
    {
        [JsonProperty("categoryId")]
        public string CategoryId { get; set; }

        [JsonProperty("categoryName")]
        public string CategoryName { get; set; }

        [JsonProperty("color")]
        public string Color { get; set; }
    }

    public class SaveEventRequest
    {
        [JsonProperty("category")]
        public string Category { get; set; }

        [JsonProperty("title")]
        public string Title { get; set; }

        [JsonProperty("startDateTime")]
        public DateTime StartDateTime { get; set; }

        [JsonProperty("endDateTime")]
        public DateTime EndDateTime { get; set; }

        [JsonProperty("description")]
        public string Description { get; set; }

        [JsonProperty("allDay")]
        public bool AllDay { get; set; }

        [JsonProperty("candidateId")]
        public long? CandidateId { get; set; }

        [JsonProperty("jobId")]
        public long? JobId { get; set; }
    }
}
