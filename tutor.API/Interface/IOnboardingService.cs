using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface IOnboardingService
    {
        Task<ApiResponseModel<OnboardingContent>> GetOnboardingContent();
    }
}
