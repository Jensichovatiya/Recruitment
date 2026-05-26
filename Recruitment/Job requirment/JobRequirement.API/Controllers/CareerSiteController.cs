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
        public async Task<IActionResult> GetCareerSiteDataAsync()
        {
            var result = await _careerSiteService.GetCareerSiteData();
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
    }
}
