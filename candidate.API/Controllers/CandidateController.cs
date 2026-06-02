using Microsoft.AspNetCore.Mvc;
using candidate.API.Interface;
using candidate.API.Models;
using System.Threading.Tasks;

namespace candidate.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CandidateController : ControllerBase
    {
        private readonly ICandidateService _candidateService;

        public CandidateController(ICandidateService candidateService)
        {
            _candidateService = candidateService;
        }

        [HttpGet("GetProfile")]
        public async Task<IActionResult> GetProfileAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetProfile(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("UpdateProfile")]
        public async Task<IActionResult> UpdateProfileAsync([FromBody] CandidateProfileDto profile)
        {
            var result = await _candidateService.UpdateProfile(profile);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("UpdateResumeMetadata")]
        public async Task<IActionResult> UpdateResumeMetadataAsync([FromBody] UpdateResumeMetadataDto req)
        {
            var result = await _candidateService.UpdateResumeMetadata(req.CandidateId, req.ResumeMetadata);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("DeleteAccount")]
        public async Task<IActionResult> DeleteAccountAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.DeleteAccount(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("RestoreAccount")]
        public async Task<IActionResult> RestoreAccountAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.RestoreAccount(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("SignOutEverywhere")]
        public async Task<IActionResult> SignOutEverywhereAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.SignOutEverywhere(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("ExportData")]
        public async Task<IActionResult> ExportDataAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.ExportData(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("Update2FASettings")]
        public async Task<IActionResult> Update2FASettingsAsync([FromQuery] int candidateId, [FromQuery] bool totp, [FromQuery] bool sms, [FromQuery] bool email)
        {
            var result = await _candidateService.Update2FASettings(candidateId, totp, sms, email);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("UpdatePassword")]
        public async Task<IActionResult> UpdatePasswordAsync([FromQuery] int candidateId, [FromQuery] string currentPassword, [FromQuery] string newPassword)
        {
            var result = await _candidateService.UpdatePassword(candidateId, currentPassword, newPassword);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetActiveSessions")]
        public async Task<IActionResult> GetActiveSessionsAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetActiveSessions(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("RevokeSession")]
        public async Task<IActionResult> RevokeSessionAsync([FromQuery] int candidateId, [FromQuery] int sessionId)
        {
            var result = await _candidateService.RevokeSession(candidateId, sessionId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("UpdateNotificationSettings")]
        public async Task<IActionResult> UpdateNotificationSettingsAsync([FromQuery] int candidateId, [FromQuery] bool emailJobMatch, [FromQuery] bool emailAppStatus, [FromQuery] bool emailRecruiterMsg, [FromQuery] bool emailCourseRec, [FromQuery] bool emailMarketing, [FromQuery] bool pushNotifications, [FromQuery] bool pushWhatsApp, [FromQuery] bool pushSMS)
        {
            var result = await _candidateService.UpdateNotificationSettings(candidateId, emailJobMatch, emailAppStatus, emailRecruiterMsg, emailCourseRec, emailMarketing, pushNotifications, pushWhatsApp, pushSMS);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("UpdatePrivacySettings")]
        public async Task<IActionResult> UpdatePrivacySettingsAsync([FromQuery] int candidateId, [FromQuery] bool visibilityPublic, [FromQuery] bool visibilityExperience, [FromQuery] bool visibilityEducation, [FromQuery] bool visibilityHideEmployer, [FromQuery] bool cookiePersonalization, [FromQuery] bool cookieCookies, [FromQuery] bool cookieMarketing)
        {
            var result = await _candidateService.UpdatePrivacySettings(candidateId, visibilityPublic, visibilityExperience, visibilityEducation, visibilityHideEmployer, cookiePersonalization, cookieCookies, cookieMarketing);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetExperienceByCandidateId")]
        public async Task<IActionResult> GetExperienceByCandidateIdAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetExperienceByCandidateId(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetExperienceById")]
        public async Task<IActionResult> GetExperienceByIdAsync([FromQuery] int experienceId)
        {
            var result = await _candidateService.GetExperienceById(experienceId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("SaveExperience")]
        public async Task<IActionResult> SaveExperienceAsync([FromBody] CandidateExperienceDto experience)
        {
            var result = await _candidateService.SaveExperience(experience);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("DeleteExperience")]
        public async Task<IActionResult> DeleteExperienceAsync([FromQuery] int experienceId)
        {
            var result = await _candidateService.DeleteExperience(experienceId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetEducationByCandidateId")]
        public async Task<IActionResult> GetEducationByCandidateIdAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetEducationByCandidateId(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("SaveEducation")]
        public async Task<IActionResult> SaveEducationAsync([FromBody] CandidateEducationDto education)
        {
            var result = await _candidateService.SaveEducation(education);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("DeleteEducation")]
        public async Task<IActionResult> DeleteEducationAsync([FromQuery] int educationId)
        {
            var result = await _candidateService.DeleteEducation(educationId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetProjectsByCandidateId")]
        public async Task<IActionResult> GetProjectsByCandidateIdAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetProjectsByCandidateId(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("SaveProject")]
        public async Task<IActionResult> SaveProjectAsync([FromBody] CandidateProjectsDto project)
        {
            var result = await _candidateService.SaveProject(project);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("DeleteProject")]
        public async Task<IActionResult> DeleteProjectAsync([FromQuery] int projectId)
        {
            var result = await _candidateService.DeleteProject(projectId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetSkillsByCandidateId")]
        public async Task<IActionResult> GetSkillsByCandidateIdAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetSkillsByCandidateId(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("AddSkill")]
        public async Task<IActionResult> AddSkillAsync([FromBody] CandidateSkillDto skill)
        {
            var result = await _candidateService.AddSkill(skill);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("DeleteSkill")]
        public async Task<IActionResult> DeleteSkillAsync([FromBody] CandidateSkillDto skill)
        {
            var result = await _candidateService.DeleteSkill(skill);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetLanguagesByCandidateId")]
        public async Task<IActionResult> GetLanguagesByCandidateIdAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetLanguagesByCandidateId(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("AddLanguage")]
        public async Task<IActionResult> AddLanguageAsync([FromBody] CandidateLanguageDto language)
        {
            var result = await _candidateService.AddLanguage(language);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("DeleteLanguage")]
        public async Task<IActionResult> DeleteLanguageAsync([FromBody] CandidateLanguageDto language)
        {
            var result = await _candidateService.DeleteLanguage(language);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetInterestsByCandidateId")]
        public async Task<IActionResult> GetInterestsByCandidateIdAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetInterestsByCandidateId(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("SaveInterests")]
        public async Task<IActionResult> SaveInterestsAsync([FromBody] CandidateInterestsDto interests)
        {
            var result = await _candidateService.SaveInterests(interests);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetDropdowns")]
        public async Task<IActionResult> GetDropdownsAsync()
        {
            var result = await _candidateService.GetDropdowns();
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAllCandidatesAsync([FromQuery] int? tutorId)
        {
            var result = await _candidateService.GetAllCandidates(tutorId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpDelete("RemoveFromCourse")]
        public async Task<IActionResult> RemoveFromCourseAsync([FromQuery] int candidateId, [FromQuery] int tutorId)
        {
            var result = await _candidateService.RemoveCandidateFromCourse(candidateId, tutorId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPut("MarkCourseCompleted")]
        public async Task<IActionResult> MarkCourseCompletedAsync([FromQuery] int candidateId, [FromQuery] int tutorId)
        {
            var result = await _candidateService.MarkCourseCompleted(candidateId, tutorId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetEnrolledCourses")]
        public async Task<IActionResult> GetEnrolledCoursesAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetEnrolledCourses(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPut("UpdateProgress")]
        public async Task<IActionResult> UpdateProgressAsync([FromBody] UpdateProgressDto req)
        {
            var result = await _candidateService.UpdateProgress(req.CandidateId, req.CourseId, req.Progress, req.CompletedLessons);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetOrders")]
        public async Task<IActionResult> GetOrdersAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetOrders(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetActivityTimeline/{candidateId}")]
        public async Task<IActionResult> GetActivityTimelineAsync(int candidateId)
        {
            var result = await _candidateService.GetActivityTimeline(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("applications")]
        public async Task<IActionResult> GetCandidateApplicationsAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetCandidateApplications(candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("applications/{applicationId}/timeline")]
        public async Task<IActionResult> GetCandidateApplicationTimelineAsync(long applicationId, [FromQuery] int candidateId)
        {
            var result = await _candidateService.GetCandidateApplicationTimeline(applicationId, candidateId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("jobs/{jobId}/pipeline-stages")]
        public async Task<IActionResult> GetJobPipelineStagesAsync(long jobId)
        {
            var result = await _candidateService.GetJobPipelineStages(jobId);
            return StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetCertificatesByCandidateId")]
        public async Task<IActionResult> GetCertificatesByCandidateIdAsync([FromQuery] int candidateId)
        {
            var result = await _candidateService.GetCertificatesByCandidateId(candidateId);
            return StatusCode(result.StatusCode, result);
        }
    }

    public class UpdateProgressDto
    {
        public int CandidateId { get; set; }
        public int CourseId { get; set; }
        public int Progress { get; set; }
        public string CompletedLessons { get; set; } = "[]";
    }

    public class UpdateResumeMetadataDto
    {
        public int CandidateId { get; set; }
        public string ResumeMetadata { get; set; } = "";
    }
}
