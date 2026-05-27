using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface ITrustSafetyService
    {
        Task<ApiResponseModel<TrustSafetyResponse>> GetTrustSafety(int tutorId);
        Task<ApiResponseModel<object>> ReportIssue(TSReportInput input);
        Task<ApiResponseModel<object>> AppealStrike(TSAppealInput input);
    }
}
