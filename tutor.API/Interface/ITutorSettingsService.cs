using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface ITutorSettingsService
    {
        Task<ApiResponseModel<TutorSettingsDto>> GetByTutorIdAsync(int tutorId);
        Task<ApiResponseModel<int>> UpdateSettingsAsync(object settings);
    }
}
