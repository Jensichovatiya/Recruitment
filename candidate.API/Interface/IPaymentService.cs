using System.Collections.Generic;
using System.Threading.Tasks;
using candidate.API.Helper;
using candidate.API.Models;

namespace candidate.API.Interface
{
    public interface IPaymentService
    {
        Task<ApiResponseModel<object>> CreateOrder(decimal amount, string currency = "INR");
        Task<ApiResponseModel<PaymentGatewayDto>> GetActiveGatewayAsync();
        Task<ApiResponseModel<object>> VerifyPayment(PaymentVerificationRequest request);
    }

    public class PaymentVerificationRequest
    {
        public string RazorpayOrderId { get; set; } = string.Empty;
        public string RazorpayPaymentId { get; set; } = string.Empty;
        public string RazorpaySignature { get; set; } = string.Empty;
        
        public long JobId { get; set; }
        public int PackageId { get; set; }
        public int PackageLimit { get; set; }
    }
}
