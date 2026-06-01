using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Interface
{
    public interface IAssessmentService
    {
        Task<ApiResponseModel<AssessmentDto>> GetAssessmentByGuidAsync(Guid guid);
        Task<ApiResponseModel<List<AssessmentDto>>> GetAllAssessmentsAsync(int pageNumber, int pageSize, string status = null);
        Task<ApiResponseModel<AssessmentDto>> CreateOrUpdateAssessmentAsync(AssessmentDto request, long currentUserId);
        Task<ApiResponseModel<bool>> DeleteAssessmentAsync(Guid guid, long currentUserId);
        
        // Candidate Facing
        Task<ApiResponseModel<AssessmentAttemptDto>> StartAttemptAsync(Guid assessmentGuid, long candidateId, long? jobId);
        Task<ApiResponseModel<bool>> SaveAttemptAnswersAsync(SubmitAssessmentRequest request);
        Task<ApiResponseModel<AssessmentAttemptDto>> SubmitAttemptAsync(Guid attemptGuid);
        Task<ApiResponseModel<AssessmentAttemptDto>> GetAttemptResultAsync(Guid attemptGuid);
        
        // Recruiter Facing
        Task<ApiResponseModel<AssessmentAttemptDto>> GradeAttemptAsync(GradeAttemptRequest request);
        Task<ApiResponseModel<List<AssessmentAttemptDto>>> GetAttemptsByCandidateIdAsync(long candidateId);
    }
}
