using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MeetingController : ControllerBase
    {
        private readonly IMeetingService _meetingService;

        public MeetingController(IMeetingService meetingService)
        {
            _meetingService = meetingService;
        }

        #region Meeting

        [HttpPost("AddEditMeeting")]
        public async Task<IActionResult> AddEditMeetingAsync([FromBody] MeetingRequest request)
        {
            var result = await _meetingService.AddEditMeeting(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllMeetings")]
        public async Task<IActionResult> GetAllMeetingsAsync()
        {
            var result = await _meetingService.GetAllMeetings();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetMeetingById/{meetingId}")]
        public async Task<IActionResult> GetMeetingByIdAsync([FromRoute] long meetingId)
        {
            var result = await _meetingService.GetMeetingById(meetingId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteMeeting/{meetingId}")]
        public async Task<IActionResult> DeleteMeetingAsync([FromRoute] long meetingId)
        {
            var result = await _meetingService.DeleteMeeting(meetingId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("meeting-lookups")]
        public async Task<IActionResult> GetMeetingLookupsAsync()
        {
            var result = await _meetingService.GetMeetingLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        #endregion
    }
}
