using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IReportsService
    {
        Task<ApiResponseModel<ReportsResponseDto>> GetReportsDataAsync();
    }
}
