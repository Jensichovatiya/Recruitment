using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class TodoRequest
    {
        [JsonProperty("todoId")]
        public long TodoId { get; set; }
        [JsonProperty("title")]
        public string Title { get; set; }
        [JsonProperty("todoDate")]
        public DateTime TodoDate { get; set; }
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
        [JsonProperty("relatedJobId")]
        public long? RelatedJobId { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
        [JsonProperty("sourceFrom")]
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
        [JsonProperty("relatedJobId")]
        public long? RelatedJobId { get; set; }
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
    }
}
