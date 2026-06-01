using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using tutor.API.Hubs;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MessageController : ControllerBase
    {
        private readonly IMessageService _messageService;
        private readonly IHubContext<ChatHub> _hubContext;

        public MessageController(IMessageService messageService, IHubContext<ChatHub> hubContext)
        {
            _messageService = messageService;
            _hubContext = hubContext;
        }

        [HttpGet("threads/{userId}")]
        public async Task<IActionResult> GetThreads(long userId)
        {
            var result = await _messageService.GetChatThreads(userId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("history/{threadId}")]
        public async Task<IActionResult> GetMessages(long threadId, [FromQuery] int page = 1, [FromQuery] int pageSize = 50)
        {
            var result = await _messageService.GetChatMessages(threadId, page, pageSize);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("send")]
        public async Task<IActionResult> SendMessage([FromBody] ChatMessageRequest request)
        {
            var result = await _messageService.SaveMessage(request);
            if (result.Success && result.Data != null)
            {
                // Push real-time to the receiver
                // For direct map if we store connection IDs by string representation of ReceiverId
                var receiverIdStr = request.ReceiverId.ToString();
                // Send to all clients except sender? Or directly to the receiver.
                // We'll broadcast to the receiver if connected via our custom SendMessageToUser
                
                // Let's call the client side method ReceiveMessage
                if (ChatHub.UserConnections.TryGetValue(receiverIdStr, out var connectionId))
                {
                    await _hubContext.Clients.Client(connectionId).SendAsync("ReceiveMessage", result.Data);
                }
            }
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("read/{threadId}")]
        public async Task<IActionResult> MarkAsRead(long threadId, [FromQuery] long userId)
        {
            var result = await _messageService.MarkMessagesAsRead(threadId, userId);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
