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

        [HttpGet("onboarding/{tutorId}")]
        public async Task<IActionResult> GetTutorOnboardingByIdAsync(string tutorId)
        {
            var result = await _tutorService.GetTutorApplicationById(tutorId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("UploadVideo")]
        public async Task<IActionResult> UploadVideo(Microsoft.AspNetCore.Http.IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest(new { success = false, message = "No file uploaded." });

            var uploadsPath = System.IO.Path.Combine(System.IO.Directory.GetCurrentDirectory(), "uploads");
            if (!System.IO.Directory.Exists(uploadsPath))
                System.IO.Directory.CreateDirectory(uploadsPath);

            // Generate unique filename
            var fileName = System.Guid.NewGuid().ToString() + System.IO.Path.GetExtension(file.FileName);
            var filePath = System.IO.Path.Combine(uploadsPath, fileName);

            using (var stream = new System.IO.FileStream(filePath, System.IO.FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // Return absolute URL
            var request = HttpContext.Request;
            var baseUrl = $"{request.Scheme}://{request.Host}{request.PathBase}";
            var fileUrl = $"{baseUrl}/uploads/{fileName}";

            return Ok(new { success = true, url = fileUrl });
        }
    }
}
