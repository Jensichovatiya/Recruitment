using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace candidate.API.Models
{
    public class SavePaymentGatewayDto
    {
        public int? GatewayID { get; set; }

        [Required(ErrorMessage = "Gateway name is required")]
        public string GatewayName { get; set; } = string.Empty;

        [Required(ErrorMessage = "KeyId is required")]
        public string KeyId { get; set; } = string.Empty;

        [Required(ErrorMessage = "KeySecret is required")]
        public string KeySecret { get; set; } = string.Empty;

        public string? WebhookKey { get; set; }

        [Required(ErrorMessage = "Environment mode is required")]
        public string EnvironmentMode { get; set; } = "Test";

        public bool IsActive { get; set; } = true;
        
        public string? GatewayMetadata { get; set; }

        public List<PaymentMethodDto> EnabledMethods { get; set; } = new List<PaymentMethodDto>();
    }
}
