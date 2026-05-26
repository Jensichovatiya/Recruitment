using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class RecentApplicationDto
    {
        [JsonProperty("candidateName")]
        public string CandidateName { get; set; }

        [JsonProperty("role")]
        public string Role { get; set; }

        [JsonProperty("department")]
        public string Department { get; set; }

        [JsonProperty("stage")]
        public string Stage { get; set; }

        [JsonProperty("appliedTime")]
        public string AppliedTime { get; set; }
    }

    public class TopRecruiterDto
    {
        [JsonProperty("recruiterName")]
        public string RecruiterName { get; set; }

        [JsonProperty("hiresMtd")]
        public int HiresMtd { get; set; }

        [JsonProperty("pipelineCount")]
        public int PipelineCount { get; set; }

        [JsonProperty("fillRate")]
        public double FillRate { get; set; }
    }

    public class DashboardTablesDto
    {
        [JsonProperty("recentApplications")]
        public List<RecentApplicationDto> RecentApplications { get; set; }

        [JsonProperty("topRecruiters")]
        public List<TopRecruiterDto> TopRecruiters { get; set; }
    }
}
