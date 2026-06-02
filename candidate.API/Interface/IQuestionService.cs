using candidate.API.Helper;
using candidate.API.Models;

namespace candidate.API.Interface
{
    public interface IQuestionService
    {
        Task<ApiResponseModel<List<CourseQuestionDto>>> GetQuestionsByCourseAsync(int courseId, string? lessonId);
        Task<ApiResponseModel<CourseQuestionDto>> GetQuestionDetailsAsync(int questionId);
        Task<ApiResponseModel<CourseQuestionDto>> AskQuestionAsync(CreateCourseQuestionDto request);
        Task<ApiResponseModel<CourseQuestionReplyDto>> AddReplyAsync(CreateCourseQuestionReplyDto request);
        Task<ApiResponseModel<bool>> MarkAsResolvedAsync(int questionId, int candidateId);
        Task<ApiResponseModel<bool>> AcceptAnswerAsync(int replyId, int candidateId);
        Task<ApiResponseModel<bool>> PinQuestionAsync(int questionId, int tutorId);
    }
}
