using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DeadlineController : ControllerBase
    {
        private readonly IDeadlineService _deadlineService;

        public DeadlineController(IDeadlineService deadlineService)
        {
            _deadlineService = deadlineService;
        }
        #region Deadline
        [HttpPost("AddEditDeadline")]
        public async Task<IActionResult> AddEditDeadlineAsync([FromBody] DeadlineRequest request)
        {
            var result = await _deadlineService.AddEditDeadline(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetDeadlineById/{deadlineId}")]
        public async Task<IActionResult> GetDeadlineByIdAsync(long deadlineId)
        {
            var result = await _deadlineService.GetDeadlineById(deadlineId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllDeadlines")]
        public async Task<IActionResult> GetAllDeadlinesAsync()
        {
            var result = await _deadlineService.GetAllDeadlines();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteDeadline/{deadlineId}")]
        public async Task<IActionResult> DeleteDeadlineAsync(long deadlineId)
        {
            var result = await _deadlineService.DeleteDeadline(deadlineId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("deadline-lookups")]
        public async Task<IActionResult> GetDeadlineLookupsAsync()
        {
            var result = await _deadlineService.GetDeadlineLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }
        #endregion
    }
}
