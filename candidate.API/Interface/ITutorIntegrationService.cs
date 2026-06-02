using System.Threading.Tasks;
using candidate.API.Models;
using candidate.API.Helper;

namespace candidate.API.Interface
{
    public interface ITutorIntegrationService
    {
        Task<ApiResponseModel<CandidateCourseDto>> GetCourseFromTutorApiAsync(string courseId);
    }
}
