using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CalendarController : ControllerBase
    {
        private readonly ICalendarService _calendarService;

        public CalendarController(ICalendarService calendarService)
        {
            _calendarService = calendarService;
        }

        [HttpGet("events")]
        public async Task<IActionResult> GetCalendarEvents([FromQuery] DateTime startDate, [FromQuery] DateTime endDate, [FromQuery] string categories = null)
        {
            if (startDate == default || endDate == default)
            {
                return BadRequest(new ApiResponseModel<List<CalendarEventDto>>
                {
                    Success = false,
                    Message = "startDate and endDate are required",
                    StatusCode = 400
                });
            }

            if (startDate > endDate)
            {
                return BadRequest(new ApiResponseModel<List<CalendarEventDto>>
                {
                    Success = false,
                    Message = "startDate must be before or equal to endDate",
                    StatusCode = 400
                });
            }

            var result = await _calendarService.GetCalendarEventsAsync(startDate, endDate, categories);
            return result.Success ? Ok(result) : StatusCode(result.StatusCode, result);
        }

        [HttpGet("categories")]
        public async Task<IActionResult> GetEventCategories()
        {
            var result = await _calendarService.GetEventCategoriesAsync();
            return result.Success ? Ok(result) : StatusCode(result.StatusCode, result);
        }

        [HttpPost("save")]
        public async Task<IActionResult> SaveEvent([FromBody] SaveEventRequest request)
        {
            var result = await _calendarService.SaveEventAsync(request);
            return result.Success ? Ok(result) : StatusCode(result.StatusCode, result);
        }

        [HttpPut("update/{id}")]
        public async Task<IActionResult> UpdateEvent(string id, [FromBody] SaveEventRequest request)
        {
            var result = await _calendarService.UpdateEventAsync(id, request);
            return result.Success ? Ok(result) : StatusCode(result.StatusCode, result);
        }
    }
}
