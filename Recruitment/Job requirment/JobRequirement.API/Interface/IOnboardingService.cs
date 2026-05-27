using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IOnboardingService
    {
        Task<ApiResponseModel<List<OnboardingResponse>>> GetAllOnboardings();
        Task<ApiResponseModel<OnboardingResponse>> GetOnboardingById(long onboardingId);
        Task<ApiResponseModel<object>> AddEditOnboarding(OnboardingRequest request);
        Task<ApiResponseModel<bool>> DeleteOnboarding(long onboardingId);
        Task<ApiResponseModel<OnboardingLookupsDto>> GetOnboardingLookups();
    }
}
