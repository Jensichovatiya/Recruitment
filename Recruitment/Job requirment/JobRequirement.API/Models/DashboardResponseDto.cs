using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class DashboardResponseDto
    {
        [JsonProperty("stats")]
        public DashboardStatsDto Stats { get; set; }

        [JsonProperty("charts")]
        public DashboardChartsDto Charts { get; set; }

        [JsonProperty("tables")]
        public DashboardTablesDto Tables { get; set; }
    }
}
