using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MentoringController : ControllerBase
    {
        private readonly IMentoringService _mentoringService;

        public MentoringController(IMentoringService mentoringService)
        {
            _mentoringService = mentoringService;
        }

        [HttpPost("AddEdit")]
        public async Task<IActionResult> AddEditMentoringSessionAsync([FromBody] MentoringRequest request)
        {
            var result = await _mentoringService.AddEditMentoringSession(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAllMentoringSessionsAsync()
        {
            var result = await _mentoringService.GetAllMentoringSessions();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetById/{id}")]
        public async Task<IActionResult> GetMentoringSessionByIdAsync(string id)
        {
            var result = await _mentoringService.GetMentoringSessionById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("Delete/{id}")]
        public async Task<IActionResult> DeleteMentoringSessionAsync(string id)
        {
            var result = await _mentoringService.DeleteMentoringSession(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("SessionTypes")]
        public async Task<IActionResult> GetSessionTypesAsync()
        {
            var result = await _mentoringService.GetSessionTypes();
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
