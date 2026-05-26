using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class SourceMetricDto
    {
        [JsonProperty("source")]
        public string Source { get; set; }

        [JsonProperty("count")]
        public int Count { get; set; }

        [JsonProperty("conversionRate")]
        public double ConversionRate { get; set; }
    }

    public class DepartmentMetricDto
    {
        [JsonProperty("department")]
        public string Department { get; set; }

        [JsonProperty("openings")]
        public int Openings { get; set; }

        [JsonProperty("filled")]
        public int Filled { get; set; }

        [JsonProperty("avgDaysToFill")]
        public double AvgDaysToFill { get; set; }

        [JsonProperty("pipelineSize")]
        public int PipelineSize { get; set; }

        [JsonProperty("fillRate")]
        public double FillRate { get; set; }
    }

    public class ReportsMetricsDto
    {
        [JsonProperty("sourceMetrics")]
        public List<SourceMetricDto> SourceMetrics { get; set; }

        [JsonProperty("departmentMetrics")]
        public List<DepartmentMetricDto> DepartmentMetrics { get; set; }
    }
}
