using System;
using System.Collections.Generic;

namespace tutor.API.Models
{
    public class PayoutResponse
    {
        public PayoutSummary Summary { get; set; } = new PayoutSummary();
        public List<PayoutItem> Payouts { get; set; } = new List<PayoutItem>();
        public List<PayoutMethodConfig> Methods { get; set; } = new List<PayoutMethodConfig>();
    }

    public class PayoutSummary
    {
        public decimal PaidTotal { get; set; }
        public decimal ProcessingTotal { get; set; }
        public string NextScheduledDate { get; set; } = string.Empty;
        public decimal AvailableBalance { get; set; }
    }

    public class PayoutItem
    {
        public string Id { get; set; } = string.Empty;
        public string Date { get; set; } = string.Empty;
        public string PeriodStart { get; set; } = string.Empty;
        public string PeriodEnd { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string MethodId { get; set; } = string.Empty;
        public string MethodLabel { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public int TxnCount { get; set; }
        public decimal GrossSales { get; set; }
        public decimal PlatformFee { get; set; }
        public decimal TdsWithheld { get; set; }
        public string? FailureReason { get; set; }
    }

    public class PayoutMethodConfig
    {
        public string Id { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public string Label { get; set; } = string.Empty;
        public string Detail { get; set; } = string.Empty;
        public bool IsDefault { get; set; }
        public int SettlementDays { get; set; }
    }
    public class AdminPendingPayout
    {
        public int PayoutID { get; set; }
        public int TutorID { get; set; }
        public string TutorName { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime RequestDate { get; set; }
        
        public int MethodID { get; set; }
        public string MethodType { get; set; } = string.Empty;
        public string MethodLabel { get; set; } = string.Empty;
        public string MethodDetail { get; set; } = string.Empty;
        
        // Detailed Method info
        public string? AccountHolder { get; set; }
        public string? BankName { get; set; }
        public string? AccountNumber { get; set; }
        public string? IFSC { get; set; }
        public string? UpiID { get; set; }
    }

    public class RejectPayoutRequest
    {
        public string Reason { get; set; } = string.Empty;
    }
}
