using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CareersSettingsController : ControllerBase
    {
        private readonly ICareersSettingsService _careersSettingsService;

        public CareersSettingsController(ICareersSettingsService careersSettingsService)
        {
            _careersSettingsService = careersSettingsService;
        }

        [HttpPost("AddEditCareersSettings")]
        public async Task<IActionResult> AddEditCareersSettingsAsync([FromBody] CareersSettingsRequest request)
        {
            if (request == null)
                return BadRequest(new ApiResponseModel<CareersSettingsResponse>
                {
                    Success = false,
                    Message = "Request body is required",
                    StatusCode = 400
                });

            if (string.IsNullOrEmpty(request.UserActionBy))
                return BadRequest(new ApiResponseModel<CareersSettingsResponse>
                {
                    Success = false,
                    Message = "UserActionBy is required",
                    StatusCode = 400
                });

            if (string.IsNullOrEmpty(request.SourceFrom))
                return BadRequest(new ApiResponseModel<CareersSettingsResponse>
                {
                    Success = false,
                    Message = "SourceFrom is required",
                    StatusCode = 400
                });

            var result = await _careersSettingsService.AddCareersSettings(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllCareersSettings")]
        public async Task<IActionResult> GetAllCareersSettingsAsync()
        {
            var result = await _careersSettingsService.GetCareersSettings();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetCareersSettingsById/{id}")]
        public async Task<IActionResult> GetCareersSettingsByIdAsync(long id)
        {
            if (id <= 0)
                return BadRequest(new ApiResponseModel<CareersSettingsResponse>
                {
                    Success = false,
                    Message = "SettingsId must be greater than 0",
                    StatusCode = 400
                });

            var result = await _careersSettingsService.GetCareersSettingsById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteCareersSettings/{id}")]
        public async Task<IActionResult> DeleteCareersSettingsAsync(long id)
        {
            if (id <= 0)
                return BadRequest(new ApiResponseModel<bool>
                {
                    Success = false,
                    Message = "SettingsId must be greater than 0",
                    StatusCode = 400
                });

            var result = await _careersSettingsService.DeleteCareersSettings(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("career-site-lookups")]
        public async Task<IActionResult> GetCareerSiteLookupsAsync()
        {
            var result = await _careersSettingsService.GetCareerSiteLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
