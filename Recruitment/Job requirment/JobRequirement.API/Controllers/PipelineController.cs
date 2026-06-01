using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PipelineController : ControllerBase
    {
        private readonly IPipelineService _pipelineService;
        private readonly IEmailService _emailService;

        public PipelineController(IPipelineService pipelineService, IEmailService emailService)
        {
            _pipelineService = pipelineService;
            _emailService = emailService;
        }

        #region Pipeline

        [HttpPost("ScheduleInterview")]
        public async Task<IActionResult> ScheduleInterviewAsync([FromBody] InterviewScheduleRequest request)
        {
            var result = await _pipelineService.ScheduleInterview(request);
            if(result.Success)
            {
                string emailBody = $"<p>Dear Candidate,</p><p>Your interview is scheduled for {request.InterviewDate} at {request.StartTime}. Meeting Link: {request.MeetingLink}</p>";
                await _emailService.SendEmailAsync("candidate@example.com", "Interview Scheduled", emailBody, "interviewer@tracket.com", "HR Tracket");
            }
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("AddEditPipeline")]
        public async Task<IActionResult> AddEditPipelineAsync([FromBody] PipelineRequest request)
        {
            var result = await _pipelineService.AddEditPipeline(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllPipelines")]
        [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
        public async Task<IActionResult> GetAllPipelinesAsync()
        {
            var result = await _pipelineService.GetAllPipelines();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("/api/jobs/{jobId}/pipeline")]
        [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
        public async Task<IActionResult> GetJobPipelineAsync([FromRoute] long jobId)
        {
            var result = await _pipelineService.GetJobPipeline(jobId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("SeedCandidates")]
        public async Task<IActionResult> SeedCandidatesAsync()
        {
            var result = await _pipelineService.SeedCandidates();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("SeedJobData/{jobId}")]
        public async Task<IActionResult> SeedJobDataAsync([FromRoute] long jobId)
        {
            var result = await _pipelineService.SeedJobData(jobId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetPipelineById/{pipelineId}")]
        public async Task<IActionResult> GetPipelineByIdAsync([FromRoute] long pipelineId)
        {
            var result = await _pipelineService.GetPipelineById(pipelineId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // [HttpDelete("{id}")]
        // public async Task<IActionResult> DeletePipeline(int id, bool forceDelete = false)
        // {
        //     var result = await _pipelineService.DeletePipelineAsync(id, forceDelete);
        //     return result.Success ? Ok(result) : BadRequest(result);
        // }


       [HttpDelete("{pipelineId}")]
public async Task<IActionResult> DeletePipeline(int pipelineId, [FromQuery] bool forceDelete = false)
{
    if (pipelineId <= 0)
        return BadRequest("Invalid PipelineId");

    var result = await _pipelineService.DeletePipelineAsync(pipelineId, forceDelete);  

    if (result.Success)
        return Ok(result);
    else
        return BadRequest(result);
        }

        [HttpGet("pipeline-stage-lookups")]
        public async Task<IActionResult> GetPipelineStageLookupsAsync()
        {
            var result = await _pipelineService.GetPipelineStageLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("dashboard-summary")]
        [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
        public async Task<IActionResult> GetDashboardSummaryAsync([FromQuery] long? pipelineId, [FromQuery] long? jobId)
        {
            var result = await _pipelineService.GetDashboardSummary(pipelineId, jobId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("templates")]
        public async Task<IActionResult> GetPipelineTemplatesAsync()
        {
            var result = await _pipelineService.GetPipelineTemplates();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("assign-pipeline")]
        public async Task<IActionResult> AssignPipelineToJobAsync([FromBody] AssignPipelineRequest request)
        {
            var result = await _pipelineService.AssignPipelineToJob(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("duplicate/{pipelineId}")]
        public async Task<IActionResult> DuplicatePipelineAsync([FromRoute] long pipelineId)
        {
            var result = await _pipelineService.DuplicatePipeline(pipelineId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        #endregion
    }
}
