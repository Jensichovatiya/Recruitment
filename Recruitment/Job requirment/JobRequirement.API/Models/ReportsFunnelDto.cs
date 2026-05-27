using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class HiringFunnelDto
    {
        [JsonProperty("stage")]
        public string Stage { get; set; }

        [JsonProperty("count")]
        public int Count { get; set; }

        [JsonProperty("percentage")]
        public double Percentage { get; set; }
    }

    public class ReportsFunnelDto
    {
        [JsonProperty("hiringFunnel")]
        public List<HiringFunnelDto> HiringFunnel { get; set; }
    }
}
