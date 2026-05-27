using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SettingsController : ControllerBase
    {
        private readonly ISettingsService _settingsService;

        public SettingsController(ISettingsService settingsService)
        {
            _settingsService = settingsService;
        }

        #region Settings

        [HttpPost("AddEditSettings")]
        public async Task<IActionResult> AddEditSettingsAsync([FromBody] SettingsRequest request)
        {
            var result = await _settingsService.AddEditSettings(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetSettings")]
        public async Task<IActionResult> GetSettingsAsync()
        {
            var result = await _settingsService.GetSettings();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetSettingsById/{settingsId}")]
        public async Task<IActionResult> GetSettingsByIdAsync(long settingsId)
        {
            var result = await _settingsService.GetSettingsById(settingsId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteSettings/{settingsId}")]
        public async Task<IActionResult> DeleteSettingsAsync(long settingsId)
        {
            var result = await _settingsService.DeleteSettings(settingsId);
            return result.Success ? Ok(result) : BadRequest(result);
        }



        [HttpGet("GetLookupsByCategory")]
        public async Task<IActionResult> GetLookupsByCategoryAsync([FromQuery] string category)
        {
            if (string.IsNullOrEmpty(category))
            {
                return BadRequest(new ApiResponseModel<object> { Success = false, Message = "Category is required", StatusCode = 400 });
            }

            var result = await _settingsService.GetLookupsByCategory(category);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        #endregion
    }
}
