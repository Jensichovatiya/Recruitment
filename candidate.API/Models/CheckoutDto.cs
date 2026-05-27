namespace candidate.API.Models
{
    public class CheckoutDto
    {
        public int CandidateId { get; set; }
        public string BillingName { get; set; } = "";
        public string BillingEmail { get; set; } = "";
        public string BillingCountry { get; set; } = "";
        public string BillingPhone { get; set; } = "";
        public string? BillingGstin { get; set; }
        public string PaymentMethod { get; set; } = "";
        public string? CouponCode { get; set; }
        
        public string? RazorpayOrderId { get; set; }
        public string? RazorpayPaymentId { get; set; }
        public string? RazorpaySignature { get; set; }
    }
}
