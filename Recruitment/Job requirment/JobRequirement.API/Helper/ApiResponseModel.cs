namespace JobRequirement.API.Helper
{
    public class ApiResponseModel<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public T Data { get; set; }
        public List<string> Errors { get; set; }
        public int StatusCode { get; set; }
        public string CorrelationId { get; set; }
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        public int TotalRecords { get; set; }
    }

    public class BaseResponseModel
    {
        [Newtonsoft.Json.JsonProperty("resultStatus")]
        public int ResultStatus { get; set; }
        [Newtonsoft.Json.JsonProperty("resultMessage")]
        public string ResultMessage { get; set; }
    }
}


























