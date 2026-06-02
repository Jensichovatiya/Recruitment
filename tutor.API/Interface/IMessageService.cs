using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface IMessageService
    {
        Task<ApiResponseModel<object>> GetChatThreads(long userId);
        Task<ApiResponseModel<object>> GetChatMessages(long threadId);
        Task<ApiResponseModel<object>> SaveMessage(ChatMessageRequest request);
    }
}
