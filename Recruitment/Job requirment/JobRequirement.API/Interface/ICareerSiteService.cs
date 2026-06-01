using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface ICareerSiteService
    {
        Task<ApiResponseModel<CareerSiteResponse>> GetCareerSiteJobs(string department, string location);
        Task<ApiResponseModel<object>> GetCareerSiteData(bool preview = false);
        Task<ApiResponseModel<bool>> UpdateSettings(CareersSettingsRequest settings);
        Task<ApiResponseModel<bool>> PublishCareerSite();
        Task<ApiResponseModel<CareerSiteJobDetailDto>> GetJobDetails(string id);
        Task<ApiResponseModel<bool>> PostApplication(CareerSiteApplicationRequest request);
    }
}
