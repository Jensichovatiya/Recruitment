using Newtonsoft.Json;
using System.Text.Json.Serialization;

namespace JobRequirement.API.Models
{
    public class OfferRequest
    {
        [JsonProperty("offerId")]
        [JsonPropertyName("offerId")]
        public long OfferId { get; set; }

        [JsonProperty("candidateId")]
        [JsonPropertyName("candidateId")]
        public long CandidateId { get; set; }

        [JsonProperty("jobId")]
        [JsonPropertyName("jobId")]
        public long JobId { get; set; }

        [JsonProperty("salaryPackage")]
        [JsonPropertyName("salaryPackage")]
        public string SalaryPackage { get; set; }

        [JsonProperty("joiningDate")]
        [JsonPropertyName("joiningDate")]
        public DateTime? JoiningDate { get; set; }

        [JsonProperty("expirationDate")]
        [JsonPropertyName("expirationDate")]
        public DateTime? ExpirationDate { get; set; }

        [JsonProperty("sentDate")]
        [JsonPropertyName("sentDate")]
        public DateTime? SentDate { get; set; }

        [JsonProperty("status")]
        [JsonPropertyName("status")]
        public string Status { get; set; } = "draft";

        [JsonProperty("clientName")]
        [JsonPropertyName("clientName")]
        public string ClientName { get; set; }

        [JsonProperty("userActionBy")]
        [JsonPropertyName("userActionBy")]
        public string UserActionBy { get; set; }

        [JsonProperty("sourceFrom")]
        [JsonPropertyName("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class OfferResponse
    {
        [JsonProperty("offerId")]
        public long OfferId { get; set; }

        [JsonProperty("guid")]
        public string Guid { get; set; }

        [JsonProperty("candidateId")]
        public long CandidateId { get; set; }

        [JsonProperty("jobId")]
        public long JobId { get; set; }

        [JsonProperty("salaryPackage")]
        public string SalaryPackage { get; set; }

        [JsonProperty("joiningDate")]
        public DateTime? JoiningDate { get; set; }

        [JsonProperty("expirationDate")]
        public DateTime? ExpirationDate { get; set; }

        [JsonProperty("sentDate")]
        public DateTime? SentDate { get; set; }

        [JsonProperty("status")]
        public string Status { get; set; }

        [JsonProperty("clientName")]
        public string ClientName { get; set; }

        [JsonProperty("isDeleted")]
        public bool IsDeleted { get; set; }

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

        [JsonProperty("guidStr")]
        public string GuidStr { get; set; }

        [JsonProperty("resultStatus")]
        public int ResultStatus { get; set; }

        [JsonProperty("resultMessage")]
        public string ResultMessage { get; set; }
    }
}
