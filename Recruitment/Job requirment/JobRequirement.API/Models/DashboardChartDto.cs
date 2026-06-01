using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class HiringTrendDto
    {
        [JsonProperty("month")]
        public string Month { get; set; }

        [JsonProperty("applied")]
        public int Applied { get; set; }

        [JsonProperty("shortlisted")]
        public int Shortlisted { get; set; }

        [JsonProperty("hired")]
        public int Hired { get; set; }
    }

    public class DepartmentOpeningsDto
    {
        [JsonProperty("department")]
        public string Department { get; set; }

        [JsonProperty("count")]
        public int Count { get; set; }
    }

    public class CandidateSourceDto
    {
        [JsonProperty("source")]
        public string Source { get; set; }

        [JsonProperty("count")]
        public int Count { get; set; }
    }

    public class DashboardChartsDto
    {
        [JsonProperty("hiringTrend")]
        public List<HiringTrendDto> HiringTrend { get; set; }

        [JsonProperty("openingsByDepartment")]
        public List<DepartmentOpeningsDto> OpeningsByDepartment { get; set; }

        [JsonProperty("candidateSources")]
        public List<CandidateSourceDto> CandidateSources { get; set; }
    }
}
