using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TutorSettingsController : ControllerBase
    {
        private readonly ITutorSettingsService _settingsService;

        public TutorSettingsController(ITutorSettingsService settingsService)
        {
            _settingsService = settingsService;
        }

        [HttpGet("Get/{tutorId}")]
        public async Task<IActionResult> Get(int tutorId)
        {
            var response = await _settingsService.GetByTutorIdAsync(tutorId);
            return Ok(response);
        }

        [HttpPost("Update")]
        public async Task<IActionResult> Update([FromBody] object settings)
        {
            var response = await _settingsService.UpdateSettingsAsync(settings);
            return Ok(response);
        }
    }
}
