using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IMeetingService
    {
        Task<ApiResponseModel<List<MeetingResponse>>> GetAllMeetings();
        Task<ApiResponseModel<MeetingResponse>> GetMeetingById(long meetingId);
        Task<ApiResponseModel<object>> AddEditMeeting(MeetingRequest request);
        Task<ApiResponseModel<bool>> DeleteMeeting(long meetingId);
        Task<ApiResponseModel<MeetingLookupsDto>> GetMeetingLookups();
    }
}