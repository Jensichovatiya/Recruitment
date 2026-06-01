using Microsoft.AspNetCore.Mvc;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
{
    /// <summary>
    /// Course Builder API
    /// All endpoints follow the prefix: /api/CourseBuild
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    public class CourseBuildController : ControllerBase
    {
        private readonly ICourseBuildService _svc;

        public CourseBuildController(ICourseBuildService svc)
        {
            _svc = svc;
        }

        // ════════════════════════════════════════════════════════════════
        //  GET  /api/CourseBuild/{id}/full
        //  Returns course + all sections/lessons + final exam in one call
        // ════════════════════════════════════════════════════════════════
        [HttpGet("{id}/full")]
        public async Task<IActionResult> GetFullCourse(string id)
        {
            var result = await _svc.GetFullCourse(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // ════════════════════════════════════════════════════════════════
        //  SECTIONS
        // ════════════════════════════════════════════════════════════════

        /// GET  /api/CourseBuild/{courseId}/sections
        [HttpGet("{courseId:int}/sections")]
        public async Task<IActionResult> GetSections(int courseId)
        {
            var result = await _svc.GetSections(courseId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// POST /api/CourseBuild/{courseId}/sections
        [HttpPost("{courseId:int}/sections")]
        public async Task<IActionResult> UpsertSection(int courseId, [FromBody] CourseSectionRequest request)
        {
            request.CourseID = courseId;
            var result = await _svc.UpsertSection(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// DELETE /api/CourseBuild/sections/{sectionId}
        [HttpDelete("sections/{sectionId:int}")]
        public async Task<IActionResult> DeleteSection(int sectionId)
        {
            var result = await _svc.DeleteSection(sectionId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // ════════════════════════════════════════════════════════════════
        //  LESSONS
        // ════════════════════════════════════════════════════════════════

        /// POST /api/CourseBuild/{courseId}/lessons
        /// Body: CourseLessonRequest (includes LessonType: video | reading | quiz)
        [HttpPost("{courseId:int}/lessons")]
        public async Task<IActionResult> UpsertLesson(int courseId, [FromBody] CourseLessonRequest request)
        {
            request.CourseID = courseId;
            var result = await _svc.UpsertLesson(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// DELETE /api/CourseBuild/lessons/{lessonId}
        [HttpDelete("lessons/{lessonId:int}")]
        public async Task<IActionResult> DeleteLesson(int lessonId)
        {
            var result = await _svc.DeleteLesson(lessonId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // ════════════════════════════════════════════════════════════════
        //  VIDEO LESSON  (convenience alias)
        // ════════════════════════════════════════════════════════════════

        /// POST /api/CourseBuild/{courseId}/lessons/video
        [HttpPost("{courseId:int}/lessons/video")]
        public async Task<IActionResult> UpsertVideoLesson(int courseId, [FromBody] CourseLessonRequest request)
        {
            request.CourseID  = courseId;
            request.LessonType = "video";
            var result = await _svc.UpsertLesson(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // ════════════════════════════════════════════════════════════════
        //  READING LESSON  (convenience alias)
        // ════════════════════════════════════════════════════════════════

        /// POST /api/CourseBuild/{courseId}/lessons/reading
        [HttpPost("{courseId:int}/lessons/reading")]
        public async Task<IActionResult> UpsertReadingLesson(int courseId, [FromBody] CourseLessonRequest request)
        {
            request.CourseID  = courseId;
            request.LessonType = "reading";
            var result = await _svc.UpsertLesson(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // ════════════════════════════════════════════════════════════════
        //  QUIZ LESSON  (convenience alias)
        // ════════════════════════════════════════════════════════════════

        /// POST /api/CourseBuild/{courseId}/lessons/quiz
        [HttpPost("{courseId:int}/lessons/quiz")]
        public async Task<IActionResult> UpsertQuizLesson(int courseId, [FromBody] CourseLessonRequest request)
        {
            request.CourseID  = courseId;
            request.LessonType = "quiz";
            var result = await _svc.UpsertLesson(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // ════════════════════════════════════════════════════════════════
        //  QUIZ QUESTIONS
        // ════════════════════════════════════════════════════════════════

        /// POST /api/CourseBuild/quiz/{quizLessonId}/questions
        [HttpPost("quiz/{quizLessonId:int}/questions")]
        public async Task<IActionResult> UpsertQuizQuestion(int quizLessonId, [FromBody] QuizQuestionRequest request)
        {
            request.QuizLessonID = quizLessonId;
            var result = await _svc.UpsertQuizQuestion(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // ════════════════════════════════════════════════════════════════
        //  FINAL EXAM
        // ════════════════════════════════════════════════════════════════

        /// GET  /api/CourseBuild/{courseId}/final-exam
        [HttpGet("{courseId:int}/final-exam")]
        public async Task<IActionResult> GetFinalExam(int courseId)
        {
            var result = await _svc.GetFinalExam(courseId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        /// POST /api/CourseBuild/{courseId}/final-exam
        [HttpPost("{courseId:int}/final-exam")]
        public async Task<IActionResult> UpsertFinalExam(int courseId, [FromBody] FinalExamRequest request)
        {
            request.CourseID = courseId;
            var result = await _svc.UpsertFinalExam(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        // ════════════════════════════════════════════════════════════════
        //  COVER IMAGE UPLOAD
        // ════════════════════════════════════════════════════════════════

        /// POST /api/CourseBuild/{courseId}/cover-image
        [HttpPost("{courseId:int}/cover-image")]
        public async Task<IActionResult> UploadCoverImage(int courseId, IFormFile file, [FromQuery] string updatedBy = "Admin")
        {
            if (file == null || file.Length == 0)
                return BadRequest(new { success = false, message = "No file provided" });

            // Validate type
            var allowed = new[] { ".jpg", ".jpeg", ".png", ".webp" };
            string ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!allowed.Contains(ext))
                return BadRequest(new { success = false, message = "Only JPG, PNG, WEBP images are allowed" });

            var result = await _svc.UploadCoverImage(courseId, file, updatedBy);
            return result.Success ? Ok(result) : StatusCode(500, result);
        }

        // ════════════════════════════════════════════════════════════════
        //  PUBLISH / SUBMIT FOR REVIEW
        // ════════════════════════════════════════════════════════════════

        /// PATCH /api/CourseBuild/{courseId}/publish
        /// Body: { "action": "publish" | "submit-for-review" | "unpublish", "updatedBy": "Admin" }
        [HttpPatch("{courseId:int}/publish")]
        public async Task<IActionResult> PublishCourse(int courseId, [FromBody] PublishCourseRequest request)
        {
            var result = await _svc.PublishCourse(courseId, request);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
