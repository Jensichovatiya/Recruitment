using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OnboardingController : ControllerBase
    {
        private readonly IOnboardingService _onboardingService;

        public OnboardingController(IOnboardingService onboardingService)
        {
            _onboardingService = onboardingService;
        }

        #region Onboarding

        [HttpPost("AddEditOnboarding")]
        public async Task<IActionResult> AddEditOnboardingAsync([FromBody] OnboardingRequest request)
        {
            var result = await _onboardingService.AddEditOnboarding(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllOnboardings")]
        public async Task<IActionResult> GetAllOnboardingsAsync()
        {
            var result = await _onboardingService.GetAllOnboardings();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetOnboardingById/{onboardingId}")]
        public async Task<IActionResult> GetOnboardingByIdAsync([FromRoute] long onboardingId)
        {
            var result = await _onboardingService.GetOnboardingById(onboardingId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteOnboarding/{onboardingId}")]
        public async Task<IActionResult> DeleteOnboardingAsync([FromRoute] long onboardingId)
        {
            var result = await _onboardingService.DeleteOnboarding(onboardingId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("onboarding-lookups")]
        public async Task<IActionResult> GetOnboardingLookupsAsync()
        {
            var result = await _onboardingService.GetOnboardingLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        #endregion
    }
}
