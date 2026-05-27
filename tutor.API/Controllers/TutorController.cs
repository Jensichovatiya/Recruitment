using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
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

        [HttpPost("AddEdit")]
        public async Task<IActionResult> AddEditTutorApplicationAsync([FromBody] TutorApplicationRequest request)
        {
            var result = await _tutorService.AddEditTutorApplication(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAllTutorApplicationsAsync()
        {
            var result = await _tutorService.GetAllTutorApplications();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetById/{id}")]
        public async Task<IActionResult> GetTutorApplicationByIdAsync(string id)
        {
            var result = await _tutorService.GetTutorApplicationById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("Delete/{id}")]
        public async Task<IActionResult> DeleteTutorApplicationAsync(string id)
        {
            var result = await _tutorService.DeleteTutorApplication(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
