namespace tutor.API.Models
{
    public class ChatMessageRequest
    {
        public long SenderId { get; set; }
        public long ReceiverId { get; set; }
        public string MessageText { get; set; }
    }
}
