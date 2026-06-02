using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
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

        [HttpPost("AddEditCandidate")]
        public async Task<IActionResult> AddEditCandidateAsync([FromBody] CandidateRequest request)
        {
            var result = await _candidateService.AddEditCandidate(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("get/{id}")]
        public async Task<IActionResult> GetCandidateByIdAsync(string id)
        {
            var result = await _candidateService.GetCandidateById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetCandidatesDashboardAsync([FromQuery] string search = null)
        {
            var result = await _candidateService.GetCandidatesDashboard(search);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("MoveStage")]
        public async Task<IActionResult> MoveCandidateStageAsync([FromBody] MoveStageRequest request)
        {
            var result = await _candidateService.MoveCandidateStage(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("AddNote")]
        public async Task<IActionResult> AddCandidateNoteAsync([FromBody] AddNoteRequest request)
        {
            var result = await _candidateService.AddCandidateNote(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetActivityTimeline/{id}")]
        public async Task<IActionResult> GetActivityTimelineAsync(string id)
        {
            var result = await _candidateService.GetActivityTimeline(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("UpdateStageRating")]
        public async Task<IActionResult> UpdateStageRatingAsync([FromBody] UpdateRatingRequest request)
        {
            var result = await _candidateService.UpdateCandidateRating(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("delete/{id}")]
        public async Task<IActionResult> DeleteCandidateAsync(string id)
        {
            var result = await _candidateService.DeleteCandidate(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("test-ping")]
        public IActionResult TestPing()
        {
            return Ok(new { Message = "Candidate Controller is alive!", Time = System.DateTime.Now });
        }
    }
}
