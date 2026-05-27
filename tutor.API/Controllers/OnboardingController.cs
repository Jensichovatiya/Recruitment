using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using tutor.API.Interface;

namespace tutor.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OnboardingController : ControllerBase
    {
        private readonly IOnboardingService _onboardingService;

        public OnboardingController(IOnboardingService onboardingService)
        {
            _onboardingService = onboardingService;
        }

        [HttpGet("Content")]
        public async Task<IActionResult> GetContent()
        {
            var response = await _onboardingService.GetOnboardingContent();
            return StatusCode(response.StatusCode, response);
        }
    }
}
