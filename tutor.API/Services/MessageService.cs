using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class MessageService : IMessageService
    {
        private readonly GeneralFunctions _gf;

        public MessageService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<object>> GetChatThreads(long userId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "UserId", userId } };
                var dt = await _gf.GetDataTableFromStoredProcAsync("USP_Chat_GetThreads", parameters);
                var list = _gf.ConvertDataTableToList(dt);
                return new ApiResponseModel<object> { Success = true, Message = "Success", StatusCode = 200, Data = list };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> GetChatMessages(long threadId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "ThreadId", threadId } };
                var dt = await _gf.GetDataTableFromStoredProcAsync("USP_Chat_GetMessages", parameters);
                var list = _gf.ConvertDataTableToList(dt);
                return new ApiResponseModel<object> { Success = true, Message = "Success", StatusCode = 200, Data = list };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> SaveMessage(ChatMessageRequest request)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "SenderId", request.SenderId },
                    { "ReceiverId", request.ReceiverId },
                    { "MessageText", request.MessageText }
                };
                var dt = await _gf.GetDataTableFromStoredProcAsync("USP_Chat_SaveMessage", parameters);
                if (dt != null && dt.Rows.Count > 0)
                {
                    var msg = new
                    {
                        MessageId = Convert.ToInt64(dt.Rows[0]["MessageId"]),
                        ThreadId = Convert.ToInt64(dt.Rows[0]["ThreadId"]),
                        SenderId = request.SenderId,
                        ReceiverId = request.ReceiverId,
                        MessageText = request.MessageText,
                        SentDate = DateTime.UtcNow,
                        IsRead = false
                    };
                    return new ApiResponseModel<object> { Success = true, Message = "Message saved", StatusCode = 200, Data = msg };
                }
                return new ApiResponseModel<object> { Success = false, Message = "Failed to save message", StatusCode = 500 };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }
    }
}
