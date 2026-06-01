namespace candidate.API.Models
{
    public class WebhookVerificationDto
    {
        public string RawBody { get; set; } = string.Empty;
        public string Signature { get; set; } = string.Empty;
        public string GatewayName { get; set; } = "RazorPay";
    }
}
