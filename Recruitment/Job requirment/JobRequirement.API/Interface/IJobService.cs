using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IJobService
    {
        Task<ApiResponseModel<List<JobResponse>>> GetAllJobs();
        Task<ApiResponseModel<JobResponse>> GetJobById(string id);
        #region job
        Task<ApiResponseModel<JobResponse>> AddEditJob(JobRequest request);
        Task<ApiResponseModel<bool>> UpdateJobPipeline(long jobId, int pipelineId);
        #endregion
        Task<ApiResponseModel<bool>> DeleteJob(string id);
        Task<ApiResponseModel<JobPostLookupsDto>> GetJobPostLookups();
        Task<ApiResponseModel<List<JobsDashboardCardDto>>> GetJobsDashboard(string status, string search);
        Task<ApiResponseModel<HiringTeamResponse>> SaveHiringTeam(HiringTeamRequest request);
        Task<ApiResponseModel<JobDetailResponse>> GetDetailedJobInfo();
        Task<ApiResponseModel<List<JobPipelineCandidateDto>>> GetJobPipelineCandidates(string id);
        Task<ApiResponseModel<List<UnifiedTimelineDto>>> GetJobTimeline(string id);
        Task<ApiResponseModel<List<HiringTeamDetailDto>>> GetJobHiringTeam(string id);
        Task<ApiResponseModel<bool>> SaveScreeningQuestions(long jobId, List<string> questions);
        Task<ApiResponseModel<List<string>>> GetScreeningQuestions(long jobId);
        Task<ApiResponseModel<List<JobBoostPackageDto>>> GetBoostPackagesAsync();
    }
}
