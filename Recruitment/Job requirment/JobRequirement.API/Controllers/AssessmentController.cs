using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AssessmentController : ControllerBase
    {
        private readonly IAssessmentService _assessmentService;

        public AssessmentController(IAssessmentService assessmentService)
        {
            _assessmentService = assessmentService;
        }

        // GET: api/Assessment
        [HttpGet]
        public async Task<IActionResult> GetAllAssessments([FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 20, [FromQuery] string status = null)
        {
            var response = await _assessmentService.GetAllAssessmentsAsync(pageNumber, pageSize, status);
            return StatusCode(response.StatusCode, response);
        }

        // GET: api/Assessment/{guid}
        [HttpGet("{guid:guid}")]
        public async Task<IActionResult> GetAssessment(Guid guid)
        {
            var response = await _assessmentService.GetAssessmentByGuidAsync(guid);
            return StatusCode(response.StatusCode, response);
        }

        // POST: api/Assessment
        [HttpPost]
        public async Task<IActionResult> CreateOrUpdateAssessment([FromBody] AssessmentDto request)
        {
            // Hardcoded UserId for now (normally from claims)
            long currentUserId = 1;
            var response = await _assessmentService.CreateOrUpdateAssessmentAsync(request, currentUserId);
            return StatusCode(response.StatusCode, response);
        }

        // DELETE: api/Assessment/{guid}
        [HttpDelete("{guid:guid}")]
        public async Task<IActionResult> DeleteAssessment(Guid guid)
        {
            long currentUserId = 1;
            var response = await _assessmentService.DeleteAssessmentAsync(guid, currentUserId);
            return StatusCode(response.StatusCode, response);
        }

        // POST: api/Assessment/{guid}/attempt
        [HttpPost("{guid:guid}/attempt")]
        public async Task<IActionResult> StartAttempt(Guid guid, [FromQuery] long candidateId, [FromQuery] long? jobId)
        {
            var response = await _assessmentService.StartAttemptAsync(guid, candidateId, jobId);
            return StatusCode(response.StatusCode, response);
        }

        // PUT: api/Assessment/attempt/{attemptGuid}/answers
        [HttpPut("attempt/{attemptGuid:guid}/answers")]
        public async Task<IActionResult> SaveAttemptAnswers(Guid attemptGuid, [FromBody] SubmitAssessmentRequest request)
        {
            request.AttemptGuid = attemptGuid;
            var response = await _assessmentService.SaveAttemptAnswersAsync(request);
            return StatusCode(response.StatusCode, response);
        }

        // POST: api/Assessment/attempt/{attemptGuid}/submit
        [HttpPost("attempt/{attemptGuid:guid}/submit")]
        public async Task<IActionResult> SubmitAttempt(Guid attemptGuid)
        {
            var response = await _assessmentService.SubmitAttemptAsync(attemptGuid);
            return StatusCode(response.StatusCode, response);
        }

        // GET: api/Assessment/attempt/{attemptGuid}/result
        [HttpGet("attempt/{attemptGuid:guid}/result")]
        public async Task<IActionResult> GetAttemptResult(Guid attemptGuid)
        {
            var response = await _assessmentService.GetAttemptResultAsync(attemptGuid);
            return StatusCode(response.StatusCode, response);
        }

        // PUT: api/Assessment/attempt/{attemptGuid}/grade
        [HttpPut("attempt/{attemptGuid:guid}/grade")]
        public async Task<IActionResult> GradeAttempt(Guid attemptGuid, [FromBody] GradeAttemptRequest request)
        {
            request.AttemptGuid = attemptGuid;
            var response = await _assessmentService.GradeAttemptAsync(request);
            return StatusCode(response.StatusCode, response);
        }

        // GET: api/Assessment/candidate/{candidateId}/attempts
        [HttpGet("candidate/{candidateId}/attempts")]
        public async Task<IActionResult> GetCandidateAttempts(long candidateId)
        {
            var response = await _assessmentService.GetAttemptsByCandidateIdAsync(candidateId);
            return StatusCode(response.StatusCode, response);
        }
    }
}
