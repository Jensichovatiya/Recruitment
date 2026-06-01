using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface IMessageService
    {
        Task<ApiResponseModel<object>> GetChatThreads(long userId);
        Task<ApiResponseModel<object>> GetChatMessages(long threadId, int page = 1, int pageSize = 50);
        Task<ApiResponseModel<object>> SaveMessage(ChatMessageRequest request);
        Task<ApiResponseModel<object>> MarkMessagesAsRead(long threadId, long userId);
    }
}
