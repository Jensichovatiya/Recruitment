using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface ICareersSettingsService
    {
        Task<ApiResponseModel<List<CareersSettingsResponse>>> GetCareersSettings();
        Task<ApiResponseModel<CareersSettingsResponse>> GetCareersSettingsById(long settingsId);
        Task<ApiResponseModel<CareersSettingsResponse>> AddCareersSettings(CareersSettingsRequest request);
        Task<ApiResponseModel<bool>> DeleteCareersSettings(long settingsId);
        Task<ApiResponseModel<CareerSiteLookupsDto>> GetCareerSiteLookups();
    }
}
