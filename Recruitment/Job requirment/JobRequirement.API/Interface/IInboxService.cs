using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IInboxService
    {
        Task<ApiResponseModel<InboxResponseDto>> GetInboxAsync(string categoryFilter = null, DateTime? startDate = null, DateTime? endDate = null, string search = null);
        Task<ApiResponseModel<bool>> MarkAllAsReadAsync(string categoryFilter = null, string userActionBy = null);
    }
}
