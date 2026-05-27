namespace JobRequirement.API.Interface
{
    public interface IEmailService
    {
        Task<bool> SendEmailAsync(string toEmail, string subject, string htmlBody, string replyToEmail = null, string replyToName = null);
    }
}
