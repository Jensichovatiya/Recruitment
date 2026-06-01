using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class JobController : ControllerBase
    {
        private readonly IJobService _jobService;
        private readonly ICareerSiteService _careerSiteService;

        public JobController(IJobService jobService, ICareerSiteService careerSiteService)
        {
            _jobService = jobService;
            _careerSiteService = careerSiteService;
        }
        #region job
        [HttpPost("AddEditJob")]
        public async Task<IActionResult> AddEditJobAsync([FromBody] JobRequest request)
        {
            var result = await _jobService.AddEditJob(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("UpdateJobPipeline")]
        public async Task<IActionResult> UpdateJobPipeline([FromBody] UpdateJobPipelineRequest request)
        {
            if (request == null || request.JobId == 0 || request.PipelineId == 0)
            {
                return BadRequest(new { success = false, message = "Invalid request" });
            }

            var result = await _jobService.UpdateJobPipeline(request.JobId, request.PipelineId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetJobById/{id}")]
        public async Task<IActionResult> GetJobByIdAsync(string id)
        {
            if (string.IsNullOrEmpty(id))
                return BadRequest(new ApiResponseModel<object>
                {
                    Success = false,
                    Message = "Id is required",
                    StatusCode = 400
                });

            var result = await _jobService.GetJobById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllJobs")]
        public async Task<IActionResult> GetAllJobsAsync()
        {
            var result = await _jobService.GetAllJobs();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteJob/{id}")]
        public async Task<IActionResult> DeleteJobAsync(string id)
        {
            if (string.IsNullOrEmpty(id))
                return BadRequest(new ApiResponseModel<bool>
                {
                    Success = false,
                    Message = "Id is required",
                    StatusCode = 400
                });

            var result = await _jobService.DeleteJob(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("job-lookups")]
        public async Task<IActionResult> GetJobPostLookupsAsync()
        {
            var result = await _jobService.GetJobPostLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetJobsDashboardAsync([FromQuery] string status = "All", [FromQuery] string search = null)
        {
            var result = await _jobService.GetJobsDashboard(status, search);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("hiring-team")]
        public async Task<IActionResult> SaveHiringTeamAsync([FromBody] HiringTeamRequest request)
        {
            if (request == null)
                return BadRequest(new ApiResponseModel<HiringTeamResponse>
                {
                    Success = false,
                    Message = "Request body is required",
                    StatusCode = 400
                });

            var result = await _jobService.SaveHiringTeam(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetDetailedJobInfo")]
        public async Task<IActionResult> GetDetailedJobInfoAsync()
        {
            var result = await _jobService.GetDetailedJobInfo();
            return result.Success ? Ok(result) : StatusCode(result.StatusCode, result);
        }

        [HttpGet("GetJobDetailsForCareerSite/{id}")]
        public async Task<IActionResult> GetJobDetailsForCareerSiteAsync(string id)
        {
            var result = await _careerSiteService.GetJobDetails(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetJobPipelineCandidates/{id}")]
        public async Task<IActionResult> GetJobPipelineCandidatesAsync(string id)
        {
            var result = await _jobService.GetJobPipelineCandidates(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetJobTimeline/{id}")]
        public async Task<IActionResult> GetJobTimelineAsync(string id, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 5)
        {
            var result = await _jobService.GetJobTimeline(id, pageNumber, pageSize);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetJobHiringTeam/{id}")]
        public async Task<IActionResult> GetJobHiringTeamAsync(string id)
        {
            var result = await _jobService.GetJobHiringTeam(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }
        [HttpPost("SaveScreeningQuestions")]
        public async Task<IActionResult> SaveScreeningQuestions([FromBody] SaveScreeningQuestionsRequest request)
        {
            var result = await _jobService.SaveScreeningQuestions(request.JobId, request.Questions);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetScreeningQuestions/{id}")]
        public async Task<IActionResult> GetScreeningQuestions(long id)
        {
            var result = await _jobService.GetScreeningQuestions(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }
        #endregion

        #region Job Notes
        [HttpGet("{id}/notes")]
        public async Task<IActionResult> GetJobNotes(string id)
        {
            var result = await _jobService.GetJobNotes(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("{id}/notes")]
        public async Task<IActionResult> AddJobNote(string id, [FromBody] AddJobNoteRequest request)
        {
            // Assuming current user is "System Admin" or similar if we don't have auth claims yet
            string createdBy = "Admin"; 
            var result = await _jobService.AddJobNote(id, request.NoteText, createdBy);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("{id}/notes/{noteId}")]
        public async Task<IActionResult> DeleteJobNote(string id, long noteId)
        {
            var result = await _jobService.DeleteJobNote(id, noteId);
            return result.Success ? Ok(result) : BadRequest(result);
        }
        #endregion
    }

    public class SaveScreeningQuestionsRequest
    {
        public long JobId { get; set; }
        public List<string> Questions { get; set; }
    }
}
