using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class InboxController : ControllerBase
    {
        private readonly IInboxService _inboxService;

        public InboxController(IInboxService inboxService)
        {
            _inboxService = inboxService;
        }

        [HttpGet("all")]
        public async Task<IActionResult> GetAllInboxItems([FromQuery] string categoryFilter = null, [FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null, [FromQuery] string search = null)
        {
            var result = await _inboxService.GetInboxAsync(categoryFilter, startDate, endDate, search);
            return result.Success ? Ok(result) : StatusCode(result.StatusCode, result);
        }

        [HttpPost("mark-all-read")]
        public async Task<IActionResult> MarkAllAsRead([FromBody] MarkAllAsReadRequest request)
        {
            var result = await _inboxService.MarkAllAsReadAsync(request.CategoryFilter, request.UserActionBy);
            return result.Success ? Ok(result) : StatusCode(result.StatusCode, result);
        }
    }
}
