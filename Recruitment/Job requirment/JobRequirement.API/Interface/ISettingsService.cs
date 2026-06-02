using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface ISettingsService
    {
        Task<ApiResponseModel<List<SettingsResponse>>> GetSettings();
        Task<ApiResponseModel<SettingsResponse>> GetSettingsById(long settingsId);
        Task<ApiResponseModel<object>> AddEditSettings(SettingsRequest request);
        Task<ApiResponseModel<bool>> DeleteSettings(long settingsId);
        Task<ApiResponseModel<List<LookupItemDto>>> GetLookupsByCategory(string category);
    }


}
