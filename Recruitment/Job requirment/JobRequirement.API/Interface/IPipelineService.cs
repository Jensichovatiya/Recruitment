using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IPipelineService
    {
        Task<ApiResponseModel<List<Dictionary<string, object>>>> GetAllPipelines();
        Task<ApiResponseModel<string>> SeedCandidates();
        Task<ApiResponseModel<string>> SeedJobData(long jobId);
        Task<ApiResponseModel<PipelineResponse>> GetPipelineById(long pipelineId);
        Task<ApiResponseModel<object>> AddEditPipeline(PipelineRequest request);
        Task<ApiResponseModel<bool>> DeletePipelineAsync(int pipelineId, bool forceDelete = false);
        Task<ApiResponseModel<bool>> AddStageToPipeline(PipelineStageRequest request);
        Task<ApiResponseModel<PipelineStageLookupsDto>> GetPipelineStageLookups();
        Task<ApiResponseModel<PipelineDashboardResponseDto>> GetDashboardSummary(long? pipelineId, long? jobId = null);
        Task<ApiResponseModel<List<PipelineTemplateDto>>> GetPipelineTemplates();
        Task<ApiResponseModel<AssignPipelineResponse>> AssignPipelineToJob(AssignPipelineRequest request);
        Task<ApiResponseModel<DuplicatePipelineResponse>> DuplicatePipeline(long pipelineId);
        Task<ApiResponseModel<string>> ScheduleInterview(InterviewScheduleRequest request);
        Task<ApiResponseModel<object>> GetJobPipeline(long jobId);
    }
}
