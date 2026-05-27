using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class DashboardStatsDto
    {
        [JsonProperty("openPositions")]
        public int OpenPositions { get; set; }

        [JsonProperty("totalCandidates")]
        public int TotalCandidates { get; set; }

        [JsonProperty("hires")]
        public int Hires { get; set; }

        [JsonProperty("interviewsScheduled")]
        public int InterviewsScheduled { get; set; }
    }

    public class PipelineTrendDto
    {
        [JsonProperty("month")]
        public string Month { get; set; }
        [JsonProperty("count")]
        public int Count { get; set; }
    }

    public class DepartmentDistributionDto
    {
        [JsonProperty("department")]
        public string Department { get; set; }
        [JsonProperty("jobCount")]
        public int JobCount { get; set; }
    }

    public class RecentCandidateDto
    {
        [JsonProperty("id")]
        public int Id { get; set; }
        [JsonProperty("name")]
        public string Name { get; set; }
        [JsonProperty("email")]
        public string Email { get; set; }
        [JsonProperty("createdDate")]
        public DateTime CreatedDate { get; set; }
        [JsonProperty("roleName")]
        public string RoleName { get; set; }
        [JsonProperty("departmentName")]
        public string DepartmentName { get; set; }
        [JsonProperty("pipelineStage")]
        public string PipelineStage { get; set; }
    }

    public class RecruiterPerformanceDto
    {
        [JsonProperty("recruiter")]
        public string Recruiter { get; set; }
        [JsonProperty("actionsCount")]
        public int ActionsCount { get; set; }
        [JsonProperty("hiresCount")]
        public int HiresCount { get; set; }
        [JsonProperty("pipelineCount")]
        public int PipelineCount { get; set; }
        [JsonProperty("fillRate")]
        public double FillRate { get; set; }
    }

    public class DashboardMetricsDto
    {
        [JsonProperty("summary")]
        public DashboardStatsDto Summary { get; set; }
        [JsonProperty("pipelineTrend")]
        public List<PipelineTrendDto> PipelineTrend { get; set; }
        [JsonProperty("departmentDistribution")]
        public List<DepartmentDistributionDto> DepartmentDistribution { get; set; }
        [JsonProperty("recentApplications")]
        public List<RecentCandidateDto> RecentApplications { get; set; }
        [JsonProperty("recruiterPerformance")]
        public List<RecruiterPerformanceDto> RecruiterPerformance { get; set; }
        [JsonProperty("candidateSources")]
        public List<CandidateSourceDto> CandidateSources { get; set; }
    }
}
