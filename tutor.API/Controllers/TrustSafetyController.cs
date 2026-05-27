using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TrustSafetyController : ControllerBase
    {
        private readonly ITrustSafetyService _trustSafetyService;

        public TrustSafetyController(ITrustSafetyService trustSafetyService)
        {
            _trustSafetyService = trustSafetyService;
        }

        [HttpGet("Get/{tutorId}")]
        public async Task<IActionResult> Get(int tutorId)
        {
            var response = await _trustSafetyService.GetTrustSafety(tutorId);
            return Ok(response);
        }

        [HttpPost("ReportIssue")]
        public async Task<IActionResult> ReportIssue([FromBody] TSReportInput input)
        {
            var response = await _trustSafetyService.ReportIssue(input);
            return Ok(response);
        }

        [HttpPost("AppealStrike")]
        public async Task<IActionResult> AppealStrike([FromBody] TSAppealInput input)
        {
            var response = await _trustSafetyService.AppealStrike(input);
            return Ok(response);
        }
    }
}
