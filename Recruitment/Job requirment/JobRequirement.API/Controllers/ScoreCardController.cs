using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ScoreCardController : ControllerBase
    {
        private readonly IScoreCardService _scoreCardService;

        public ScoreCardController(IScoreCardService scoreCardService)
        {
            _scoreCardService = scoreCardService;
        }

        [HttpPost("save")]
        public async Task<IActionResult> SaveScoreCard([FromBody] SaveScoreCardRequest request)
        {
            if (request == null || request.JobId == 0 || string.IsNullOrEmpty(request.ScoreCardSchema))
            {
                return BadRequest(new { success = false, message = "Invalid request" });
            }

            int result = await _scoreCardService.SaveScoreCard(request.JobId, request.ScoreCardSchema);

            if (result == 200)
            {
                return Ok(new { success = true, message = "Score Card saved successfully" });
            }
            else
            {
                return StatusCode(500, new { success = false, message = "Failed to save Score Card" });
            }
        }

        [HttpGet("load/{jobId}")]
        public async Task<IActionResult> LoadScoreCard(int jobId)
        {
            if (jobId == 0)
            {
                return BadRequest(new { success = false, message = "Invalid JobId" });
            }

            string schema = await _scoreCardService.LoadScoreCard(jobId);

            if (schema != null)
            {
                return Ok(new { success = true, data = schema });
            }
            else
            {
                return Ok(new { success = true, data = (string)null, message = "No Score Card found for this job" });
            }
        }
    }
}
