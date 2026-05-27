using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IInterviewService
    {
        Task<ApiResponseModel<List<InterviewResponse>>> GetAllInterviews();
        Task<ApiResponseModel<InterviewResponse>> GetInterviewById(string id);
        #region interview
        Task<ApiResponseModel<InterviewResponse>> AddEditInterview(InterviewRequest request);
        #endregion
        Task<ApiResponseModel<bool>> DeleteInterview(long interviewId);
        Task<ApiResponseModel<InterviewLookupsDto>> GetInterviewLookups();
    }
}
