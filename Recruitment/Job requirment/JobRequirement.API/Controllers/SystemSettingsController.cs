using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SystemSettingsController : ControllerBase
    {
        private readonly ISystemSettingsService _systemSettingsService;

        public SystemSettingsController(ISystemSettingsService systemSettingsService)
        {
            _systemSettingsService = systemSettingsService;
        }

        #region System Settings

        [HttpPost("AddEditSystemSettings")]
        public async Task<IActionResult> AddEditSystemSettingsAsync([FromBody] SystemSettingsRequestDTO request)
        {
            var result = await _systemSettingsService.AddEditSystemSettings(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllSettings")]
        public async Task<IActionResult> GetAllSettingsAsync()
        {
            var result = await _systemSettingsService.GetAllSettings();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetSettingsById/{id}")]
        public async Task<IActionResult> GetSettingsByIdAsync([FromRoute] long id)
        {
            var result = await _systemSettingsService.GetSettingsById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        #endregion
    }
}
