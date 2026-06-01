using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CareerSiteController : ControllerBase
    {
        private readonly ICareerSiteService _careerSiteService;

        public CareerSiteController(ICareerSiteService careerSiteService)
        {
            _careerSiteService = careerSiteService;
        }

        [HttpGet("jobs")]
        public async Task<IActionResult> GetCareerSiteJobsAsync([FromQuery] string department = null, [FromQuery] string location = null)
        {
            var result = await _careerSiteService.GetCareerSiteJobs(department, location);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("get-data")]
        public async Task<IActionResult> GetCareerSiteDataAsync([FromQuery] bool preview = false)
        {
            var result = await _careerSiteService.GetCareerSiteData(preview);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("update-settings")]
        public async Task<IActionResult> UpdateSettingsAsync([FromBody] CareersSettingsRequest settings)
        {
            var result = await _careerSiteService.UpdateSettings(settings);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("publish")]
        public async Task<IActionResult> PublishCareerSiteAsync()
        {
            var result = await _careerSiteService.PublishCareerSite();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetJobDetailsForCareerSite/{id}")]
        public async Task<IActionResult> GetJobDetailsAsync(string id)
        {
            var result = await _careerSiteService.GetJobDetails(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("submit-application")]
        public async Task<IActionResult> PostApplicationAsync([FromBody] CareerSiteApplicationRequest request)
        {
            var result = await _careerSiteService.PostApplication(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("upload-resume")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadResumeAsync(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                    return BadRequest(new { success = false, message = "No file uploaded" });

                if (file.Length > 5 * 1024 * 1024)
                    return BadRequest(new { success = false, message = "File exceeds 5MB limit" });

                var allowedExtensions = new[] { ".pdf", ".doc", ".docx", ".txt", ".jpg", ".jpeg", ".png" };
                var ext = System.IO.Path.GetExtension(file.FileName).ToLowerInvariant();
                if (!allowedExtensions.Contains(ext))
                    return BadRequest(new { success = false, message = $"File type '{ext}' is not allowed" });

                var uploadsFolder = System.IO.Path.Combine(Directory.GetCurrentDirectory(), "uploads", "resumes");
                if (!System.IO.Directory.Exists(uploadsFolder))
                    System.IO.Directory.CreateDirectory(uploadsFolder);

                var fileName = $"{Guid.NewGuid()}{ext}";
                var filePath = System.IO.Path.Combine(uploadsFolder, fileName);

                using (var stream = new System.IO.FileStream(filePath, System.IO.FileMode.Create))
                    await file.CopyToAsync(stream);

                var url = $"/uploads/resumes/{fileName}";
                return Ok(new { success = true, message = "Resume uploaded successfully", data = url });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Upload failed", errors = new[] { ex.Message } });
            }
        }

        [HttpPost("upload-image")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadImageAsync(IFormFile file, [FromForm] string type = "logo")
        {
            try
            {
                if (file == null || file.Length == 0)
                    return BadRequest(new { success = false, message = "No file uploaded" });

                if (file.Length > 10 * 1024 * 1024)
                    return BadRequest(new { success = false, message = "File exceeds 10MB limit" });

                var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg" };
                var ext = System.IO.Path.GetExtension(file.FileName).ToLowerInvariant();
                if (!allowedExtensions.Contains(ext))
                    return BadRequest(new { success = false, message = $"File type '{ext}' is not allowed. Use JPG, PNG, GIF, WEBP, or SVG." });

                var subfolder = type == "cover" ? "covers" : "logos";
                var uploadsFolder = System.IO.Path.Combine(Directory.GetCurrentDirectory(), "uploads", "branding", subfolder);
                if (!System.IO.Directory.Exists(uploadsFolder))
                    System.IO.Directory.CreateDirectory(uploadsFolder);

                var fileName = $"{Guid.NewGuid()}{ext}";
                var filePath = System.IO.Path.Combine(uploadsFolder, fileName);

                using (var stream = new System.IO.FileStream(filePath, System.IO.FileMode.Create))
                    await file.CopyToAsync(stream);

                var url = $"/uploads/branding/{subfolder}/{fileName}";
                return Ok(new { success = true, message = "Image uploaded successfully", data = url });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Upload failed", errors = new[] { ex.Message } });
            }
        }
        [HttpGet("download-resume")]
        public IActionResult DownloadResume([FromQuery] string url, [FromQuery] string name)
        {
            if (string.IsNullOrEmpty(url)) return BadRequest("URL is required");
            var cleanUrl = url.Split('?')[0].TrimStart('/');
            var physicalPath = System.IO.Path.Combine(Directory.GetCurrentDirectory(), cleanUrl.Replace("/", "\\"));
            if (!System.IO.File.Exists(physicalPath)) return NotFound("Resume file not found");

            var ext = System.IO.Path.GetExtension(physicalPath).ToLower();
            var contentType = ext == ".pdf" ? "application/pdf" : (ext == ".doc" || ext == ".docx" ? "application/msword" : "application/octet-stream");
            var safeName = string.IsNullOrWhiteSpace(name) ? "Candidate" : name;
            safeName = System.Text.RegularExpressions.Regex.Replace(safeName, "[^a-zA-Z0-9]", "_");

            return PhysicalFile(physicalPath, contentType, $"{safeName}_Resume{ext}");
        }
    }
}
