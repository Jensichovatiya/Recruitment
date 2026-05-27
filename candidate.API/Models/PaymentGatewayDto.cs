using System;

using System;
using System.Collections.Generic;

namespace candidate.API.Models
{
    public class PaymentMethodDto
    {
        public string MethodKey { get; set; } = string.Empty;
        public string MethodLabel { get; set; } = string.Empty;
        public bool IsEnabled { get; set; }
    }
    public class PaymentGatewayDto
    {
        public int GatewayID { get; set; }
        public string GatewayName { get; set; } = string.Empty;
        public string KeyId { get; set; } = string.Empty;
        public string? WebhookKey { get; set; }
        public string EnvironmentMode { get; set; } = "Test";
        public bool IsActive { get; set; }
        public DateTime? LastSyncDate { get; set; }
        public string? GatewayMetadata { get; set; }
        public List<PaymentMethodDto> EnabledMethods { get; set; } = new List<PaymentMethodDto>();
    }
}
