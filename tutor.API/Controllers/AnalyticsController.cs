using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;

namespace tutor.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AnalyticsController : ControllerBase
    {
        private readonly IAnalyticsService _analyticsService;

        public AnalyticsController(IAnalyticsService analyticsService)
        {
            _analyticsService = analyticsService;
        }

        [HttpGet("GetAll/{tutorId}")]
        public async Task<IActionResult> GetAll(int tutorId)
        {
            var response = await _analyticsService.GetAnalytics(tutorId);
            return Ok(response);
        }

        [HttpGet("GetDashboard/{tutorId}")]
        public async Task<IActionResult> GetDashboard(int tutorId)
        {
            var response = await _analyticsService.GetTutorDashboard(tutorId);
            return Ok(response);
        }
    }
}
