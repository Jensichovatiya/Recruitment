using System.Collections.Generic;

namespace tutor.API.Models
{
    public class TutorSettingsDto
    {
        public int TutorId { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Timezone { get; set; } = string.Empty;
        public string Language { get; set; } = string.Empty;
        public bool EmailVerified { get; set; }
        public bool PhoneVerified { get; set; }
        public bool IdentityVerified { get; set; }
        public bool ExpertVerified { get; set; }
        public string TwoFa { get; set; } = "app";
        public string LegalName { get; set; } = string.Empty;
        public string Pan { get; set; } = string.Empty;
        public string Gstin { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string Currency { get; set; } = "INR";
        public string DateFormat { get; set; } = "DD/MM/YYYY";
        public string EmailDigest { get; set; } = "realtime";
        public Dictionary<string, bool> EmailPrefs { get; set; } = new();
        public Dictionary<string, bool> PushPrefs { get; set; } = new();
        public Dictionary<string, bool> SmsPrefs { get; set; } = new();
    }
}
