using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IStageService
    {
        Task<ApiResponseModel<List<StageResponse>>> GetAllStages();
        Task<ApiResponseModel<List<StageResponse>>> GetStagesByPipelineId(long pipelineId);
        Task<ApiResponseModel<StageResponse>> GetStageById(long stageId);
        Task<ApiResponseModel<object>> AddEditStage(StageRequest request);
        Task<ApiResponseModel<bool>> DeleteStage(long stageId);
    }
}
