using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _dashboardService;

        public DashboardController(IDashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        [HttpGet("GetDashboardOverview")]
        public async Task<IActionResult> GetDashboardOverview()
        {
            var result = await _dashboardService.GetDashboardDataAsync();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("metrics")]
        [HttpGet("/api/Dashboard-metrics")]
        public async Task<IActionResult> GetDashboardMetrics([FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null)
        {
            var result = await _dashboardService.GetDashboardMetrics(startDate, endDate);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
