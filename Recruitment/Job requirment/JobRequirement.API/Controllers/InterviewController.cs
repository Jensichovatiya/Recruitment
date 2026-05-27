using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class InterviewController : ControllerBase
    {
        private readonly IInterviewService _interviewService;

        public InterviewController(IInterviewService interviewService)
        {
            _interviewService = interviewService;
        }
        #region interview
        [HttpPost("AddEditInterview")]
        public async Task<IActionResult> AddEditInterviewAsync([FromBody] InterviewRequest request)
        {
            var result = await _interviewService.AddEditInterview(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetInterviewById/{id}")]
        public async Task<IActionResult> GetInterviewByIdAsync(string id)
        {
            if (string.IsNullOrEmpty(id))
                return BadRequest(new ApiResponseModel<object>
                {
                    Success = false,
                    Message = "ID is required",
                    StatusCode = 400
                });

            var result = await _interviewService.GetInterviewById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllInterviews")]
        public async Task<IActionResult> GetAllInterviewsAsync()
        {
            var result = await _interviewService.GetAllInterviews();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteInterview/{interviewId}")]
        public async Task<IActionResult> DeleteInterviewAsync([FromRoute] long interviewId)
        {
            if (interviewId <= 0)
                return BadRequest(new ApiResponseModel<bool>
                {
                    Success = false,
                    Message = "InterviewId must be greater than 0",
                    StatusCode = 400
                });

            var result = await _interviewService.DeleteInterview(interviewId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("interview-lookups")]
        public async Task<IActionResult> GetInterviewLookupsAsync()
        {
            var result = await _interviewService.GetInterviewLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        #endregion
    }
}
