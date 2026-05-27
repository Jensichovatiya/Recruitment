using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface ISystemSettingsService
    {
        Task<ApiResponseModel<object>> AddEditSystemSettings(SystemSettingsRequestDTO request);
        Task<ApiResponseModel<SystemSettingsResponseDTO>> GetSettingsById(long settingsId);
        Task<ApiResponseModel<List<SystemSettingsResponseDTO>>> GetAllSettings();
    }
}
