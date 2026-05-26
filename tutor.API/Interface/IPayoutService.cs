using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface IPayoutService
    {
        Task<ApiResponseModel<PayoutResponse>> GetPayouts(int tutorId);
        Task<ApiResponseModel<int>> UpsertPayoutMethod(string jsonData);
        Task<ApiResponseModel<int>> DeletePayoutMethod(int methodId, int tutorId);
        Task<ApiResponseModel<PayoutItem>> GetPayoutById(int payoutId);
        Task<ApiResponseModel<int>> CreatePayout(string jsonData);
        
        Task<ApiResponseModel<System.Collections.Generic.List<AdminPendingPayout>>> GetPendingPayouts();
        Task<ApiResponseModel<int>> ApprovePayout(int payoutId);
        Task<ApiResponseModel<int>> ProcessPayout(int payoutId);
        Task<ApiResponseModel<int>> RejectPayout(int payoutId, string reason);
    }
}
