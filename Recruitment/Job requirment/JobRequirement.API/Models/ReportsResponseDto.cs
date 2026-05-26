using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class TrendDto
    {
        [JsonProperty("month")]
        public string Month { get; set; }

        [JsonProperty("value")]
        public double Value { get; set; }
    }

    public class ReportsResponseDto
    {
        [JsonProperty("stats")]
        public ReportsStatsDto Stats { get; set; }

        [JsonProperty("funnel")]
        public ReportsFunnelDto Funnel { get; set; }

        [JsonProperty("metrics")]
        public ReportsMetricsDto Metrics { get; set; }

        [JsonProperty("timeToHireTrend")]
        public List<TrendDto> TimeToHireTrend { get; set; }

        [JsonProperty("costPerHireTrend")]
        public List<TrendDto> CostPerHireTrend { get; set; }
    }
}
