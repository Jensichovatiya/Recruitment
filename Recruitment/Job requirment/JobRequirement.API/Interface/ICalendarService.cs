using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface ICalendarService
    {
        Task<ApiResponseModel<List<CalendarEventDto>>> GetCalendarEventsAsync(DateTime startDate, DateTime endDate, string categories = null);
        Task<ApiResponseModel<List<EventCategoryDto>>> GetEventCategoriesAsync();
        Task<ApiResponseModel<bool>> SaveEventAsync(SaveEventRequest request);
        Task<ApiResponseModel<bool>> UpdateEventAsync(string id, SaveEventRequest request);
    }
}
