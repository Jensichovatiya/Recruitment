using System.Threading.Tasks;
using candidate.API.Helper;
using candidate.API.Models;

namespace candidate.API.Interface
{
    public interface ICandidateService
    {
        Task<ApiResponseModel<CandidateProfileDto>> GetProfile(int candidateId);
        Task<ApiResponseModel<bool>> UpdateProfile(CandidateProfileDto profile);
        Task<ApiResponseModel<bool>> UpdateResumeMetadata(int candidateId, string resumeMetadata);
        Task<ApiResponseModel<List<CandidateExperienceDto>>> GetExperienceByCandidateId(int candidateId);
        Task<ApiResponseModel<CandidateExperienceDto>> GetExperienceById(int experienceId);
        Task<ApiResponseModel<bool>> SaveExperience(CandidateExperienceDto experience);
        Task<ApiResponseModel<bool>> DeleteExperience(int experienceId);
        Task<ApiResponseModel<List<CandidateEducationDto>>> GetEducationByCandidateId(int candidateId);
        Task<ApiResponseModel<bool>> SaveEducation(CandidateEducationDto education);
        Task<ApiResponseModel<bool>> DeleteEducation(int educationId);
        Task<ApiResponseModel<List<CandidateProjectsDto>>> GetProjectsByCandidateId(int candidateId);
        Task<ApiResponseModel<bool>> SaveProject(CandidateProjectsDto project);
        Task<ApiResponseModel<bool>> DeleteProject(int projectId);
        Task<ApiResponseModel<List<string>>> GetSkillsByCandidateId(int candidateId);
        Task<ApiResponseModel<bool>> AddSkill(CandidateSkillDto skill);
        Task<ApiResponseModel<bool>> DeleteSkill(CandidateSkillDto skill);
        Task<ApiResponseModel<List<string>>> GetLanguagesByCandidateId(int candidateId);
        Task<ApiResponseModel<bool>> AddLanguage(CandidateLanguageDto language);
        Task<ApiResponseModel<bool>> DeleteLanguage(CandidateLanguageDto language);
        Task<ApiResponseModel<CandidateInterestsDto>> GetInterestsByCandidateId(int candidateId);
        Task<ApiResponseModel<bool>> SaveInterests(CandidateInterestsDto interests);
        Task<ApiResponseModel<List<LookupDto>>> GetDropdowns();
        Task<ApiResponseModel<bool>> DeleteAccount(int candidateId);
        Task<ApiResponseModel<bool>> RestoreAccount(int candidateId);
        Task<ApiResponseModel<bool>> SignOutEverywhere(int candidateId);
        Task<ApiResponseModel<object>> ExportData(int candidateId);
        Task<ApiResponseModel<bool>> Update2FASettings(int candidateId, bool totp, bool sms, bool email);
        Task<ApiResponseModel<bool>> UpdatePassword(int candidateId, string currentPassword, string newPassword);
        Task<ApiResponseModel<List<Dictionary<string, object>>>> GetActiveSessions(int candidateId);
        Task<ApiResponseModel<bool>> RevokeSession(int candidateId, int sessionId);
        Task<ApiResponseModel<bool>> UpdateNotificationSettings(int candidateId, bool emailJobMatch, bool emailAppStatus, bool emailRecruiterMsg, bool emailCourseRec, bool emailMarketing, bool pushNotifications, bool pushWhatsApp, bool pushSMS);
        Task<ApiResponseModel<bool>> UpdatePrivacySettings(int candidateId, bool visibilityPublic, bool visibilityExperience, bool visibilityEducation, bool visibilityHideEmployer, bool cookiePersonalization, bool cookieCookies, bool cookieMarketing);
        Task<ApiResponseModel<List<CandidateProfileDto>>> GetAllCandidates(int? tutorId);
        Task<ApiResponseModel<bool>> RemoveCandidateFromCourse(int candidateId, int tutorId);
        Task<ApiResponseModel<bool>> MarkCourseCompleted(int candidateId, int tutorId);
        Task<ApiResponseModel<List<Dictionary<string, object>>>> GetEnrolledCourses(int candidateId);
        Task<ApiResponseModel<bool>> UpdateProgress(int candidateId, int courseId, int progress, string completedLessons);
        Task<ApiResponseModel<List<Dictionary<string, object>>>> GetOrders(int candidateId);
        Task<ApiResponseModel<List<Dictionary<string, object>>>> GetActivityTimeline(int candidateId);
        Task<ApiResponseModel<List<CandidateApplicationDto>>> GetCandidateApplications(int candidateId);
        Task<ApiResponseModel<List<ApplicationTimelineGroupDto>>> GetCandidateApplicationTimeline(long applicationId, int candidateId);
        Task<ApiResponseModel<List<JobPipelineStageDto>>> GetJobPipelineStages(long jobId);
        Task<ApiResponseModel<List<Dictionary<string, object>>>> GetCertificatesByCandidateId(int candidateId);
    }
}
