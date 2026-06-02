using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface ICandidateService
    {
        Task<ApiResponseModel<List<CandidateResponse>>> GetAllCandidates();
        Task<ApiResponseModel<CandidateResponse>> GetCandidateById(string id);
        #region Candidate
        Task<ApiResponseModel<CandidateResponse>> AddEditCandidate(CandidateRequest request);
        #endregion
        Task<ApiResponseModel<bool>> DeleteCandidate(string id);
        Task<ApiResponseModel<CandidateLookupsDto>> GetCandidateLookups();
        Task<ApiResponseModel<List<CandidatesDashboardDto>>> GetCandidatesDashboard(string search);
        Task<ApiResponseModel<bool>> MoveCandidateStage(MoveStageRequest request);
        Task<ApiResponseModel<bool>> AddCandidateNote(AddNoteRequest request);
        Task<ApiResponseModel<bool>> UpdateCandidateRating(UpdateRatingRequest request);
        Task<ApiResponseModel<List<UnifiedTimelineDto>>> GetActivityTimeline(string id);
    }
}
