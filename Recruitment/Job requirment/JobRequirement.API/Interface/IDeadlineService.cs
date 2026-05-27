using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IDeadlineService
    {
        Task<ApiResponseModel<List<DeadlineResponse>>> GetAllDeadlines();
        Task<ApiResponseModel<DeadlineResponse>> GetDeadlineById(long deadlineId);
        #region deadline
        Task<ApiResponseModel<DeadlineResponse>> AddEditDeadline(DeadlineRequest request);
        #endregion
        Task<ApiResponseModel<bool>> DeleteDeadline(long deadlineId);
        Task<ApiResponseModel<DeadlineLookupsDto>> GetDeadlineLookups();
    }
}
