using Microsoft.AspNetCore.Mvc;
using candidate.API.Interface;
using System.Threading.Tasks;

namespace candidate.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TutorController : ControllerBase
    {
        private readonly ITutorService _tutorService;

        public TutorController(ITutorService tutorService)
        {
            _tutorService = tutorService;
        }

        [HttpGet("GetTutorProfileByHandle/{handle}")]
        public async Task<IActionResult> GetTutorProfileByHandleAsync(string handle)
        {
            var result = await _tutorService.GetTutorProfileByHandle(handle);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
