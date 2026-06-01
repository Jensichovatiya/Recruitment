using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface ICourseBuildService
    {
        // Sections
        Task<ApiResponseModel<CourseSectionModel>> UpsertSection(CourseSectionRequest request);
        Task<ApiResponseModel<List<SectionDetailDto>>> GetSections(int courseId);
        Task<ApiResponseModel<bool>> DeleteSection(int sectionId);

        // Lessons
        Task<ApiResponseModel<CourseLessonModel>> UpsertLesson(CourseLessonRequest request);
        Task<ApiResponseModel<bool>> DeleteLesson(int lessonId);

        // Quiz questions
        Task<ApiResponseModel<QuizQuestionModel>> UpsertQuizQuestion(QuizQuestionRequest request);

        // Final Exam
        Task<ApiResponseModel<FinalExamModel>> UpsertFinalExam(FinalExamRequest request);
        Task<ApiResponseModel<FinalExamModel>> GetFinalExam(int courseId);

        // Cover Image
        Task<ApiResponseModel<CoverImageResponse>> UploadCoverImage(int courseId, IFormFile file, string updatedBy);

        // Publish / Submit for review
        Task<ApiResponseModel<bool>> PublishCourse(int courseId, PublishCourseRequest request);

        // Full course
        Task<ApiResponseModel<FullCourseResponse>> GetFullCourse(string id);
    }
}
