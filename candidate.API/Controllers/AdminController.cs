using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using candidate.API.Interface;
using candidate.API.Models;

namespace candidate.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly IAdminService _adminService;

        public AdminController(IAdminService adminService)
        {
            _adminService = adminService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> LoginAsync([FromBody] AdminLoginDto loginDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(new Helper.ApiResponseModel<object>
                {
                    Success = false,
                    Message = "Validation failed",
                    StatusCode = 400
                });
            }

            var result = await _adminService.LoginAsync(loginDto);
            if (result.Success)
            {
                return Ok(result);
            }
            return StatusCode(result.StatusCode, result);
        }
    }
}
