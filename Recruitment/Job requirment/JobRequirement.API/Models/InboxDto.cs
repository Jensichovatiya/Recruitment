using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class InboxCountersDto
    {
        [JsonProperty("unread")]
        public int Unread { get; set; }

        [JsonProperty("applications")]
        public int Applications { get; set; }

        [JsonProperty("interviews")]
        public int Interviews { get; set; }

        [JsonProperty("meetings")]
        public int Meetings { get; set; }
    }

    public class InboxActivityDto
    {
        [JsonProperty("uniqueKey")]
        public string UniqueKey { get; set; }

        [JsonProperty("id")]
        public long Id { get; set; }

        [JsonProperty("category")]
        public string Category { get; set; }

        [JsonProperty("message")]
        public string Message { get; set; }

        [JsonProperty("time")]
        public DateTime Time { get; set; }

        [JsonProperty("userName")]
        public string UserName { get; set; }

        [JsonProperty("badgeType")]
        public string BadgeType { get; set; }

        [JsonProperty("isRead")]
        public bool IsRead { get; set; }

        [JsonProperty("isStarred")]
        public bool IsStarred { get; set; }

        [JsonProperty("isReminder")]
        public bool IsReminder { get; set; }

        [JsonProperty("candidateId")]
        public long? CandidateId { get; set; }

        [JsonProperty("applicationId")]
        public long? ApplicationId { get; set; }

        [JsonProperty("candidateName")]
        public string CandidateName { get; set; }

        [JsonProperty("startTime")]
        public DateTime? StartTime { get; set; }

        [JsonProperty("endTime")]
        public DateTime? EndTime { get; set; }
    }

    public class InboxResponseDto
    {
        [JsonProperty("counters")]
        public InboxCountersDto Counters { get; set; }

        [JsonProperty("activities")]
        public List<InboxActivityDto> Activities { get; set; }
    }

    public class MarkAllAsReadRequest
    {
        [JsonProperty("categoryFilter")]
        public string CategoryFilter { get; set; }

        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
    }
}
