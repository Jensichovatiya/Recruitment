using System.Collections.Generic;
using System.Threading.Tasks;
using candidate.API.Helper;
using candidate.API.Models;

namespace candidate.API.Interface
{
    public interface IPaymentGatewayService
    {
        Task<ApiResponseModel<List<PaymentGatewayDto>>> GetPaymentGatewaysAsync(int? gatewayId = null);
        Task<ApiResponseModel<object>> SavePaymentGatewayAsync(SavePaymentGatewayDto dto, string user);
        Task<ApiResponseModel<object>> UpdatePaymentGatewayAsync(SavePaymentGatewayDto dto, string user);
        Task<ApiResponseModel<object>> DeletePaymentGatewayAsync(int gatewayId);
        Task<ApiResponseModel<object>> SyncGatewayMethodsAsync(int gatewayId, string user);
        Task<ApiResponseModel<bool>> VerifyWebhookSignatureAsync(string payload, string signature, string gatewayName);
    }
}
