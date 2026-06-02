using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IDashboardService
    {
        Task<ApiResponseModel<DashboardResponseDto>> GetDashboardDataAsync();
        Task<ApiResponseModel<DashboardMetricsDto>> GetDashboardMetrics(DateTime? startDate = null, DateTime? endDate = null);
    }
}
