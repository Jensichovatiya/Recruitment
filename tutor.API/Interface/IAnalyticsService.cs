using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface IAnalyticsService
    {
        Task<ApiResponseModel<AnalyticsResponse>> GetAnalytics(int tutorId);
        Task<ApiResponseModel<TutorDashboardResponse>> GetTutorDashboard(int tutorId);
    }
}
