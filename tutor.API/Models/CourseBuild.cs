using System;
using System.Collections.Generic;

namespace tutor.API.Models
{
    // ─── Section ────────────────────────────────────────────────────────────────

    public class CourseSectionModel
    {
        public int SectionID { get; set; }
        public int CourseID { get; set; }
        public string Title { get; set; } = "";
        public int SortOrder { get; set; } = 0;
    }

    public class CourseSectionRequest : CourseSectionModel { }

    // ─── Lesson (base) ──────────────────────────────────────────────────────────

    public class CourseLessonModel
    {
        public int LessonID { get; set; }
        public int SectionID { get; set; }
        public int CourseID { get; set; }
        public string Title { get; set; } = "";
        /// <summary>video | reading | quiz</summary>
        public string LessonType { get; set; } = "video";
        public int SortOrder { get; set; } = 0;
        public bool IsPreview { get; set; } = false;

        // Video fields
        public string? VideoSource { get; set; }     // youtube | upload
        public string? VideoUrl { get; set; }
        public string? VideoFilePath { get; set; }
        public int? DurationSeconds { get; set; }

        // Reading fields
        public string? Content { get; set; }
        public int? EstimatedMinutes { get; set; }

        // Quiz fields
        public int PassMark { get; set; } = 60;
        public int? TimeLimitSecs { get; set; }
    }

    public class CourseLessonRequest : CourseLessonModel { }

    // ─── Quiz Question ───────────────────────────────────────────────────────────

    public class QuizOptionModel
    {
        public int OptionID { get; set; }
        public string OptionText { get; set; } = "";
        public bool IsCorrect { get; set; } = false;
        public int SortOrder { get; set; } = 0;
    }

    public class QuizQuestionModel
    {
        public int QuestionID { get; set; }
        public int QuizLessonID { get; set; }
        public string QuestionText { get; set; } = "";
        /// <summary>single | multiple</summary>
        public string QuestionType { get; set; } = "single";
        public int SortOrder { get; set; } = 0;
        public string? Explanation { get; set; }
        public List<QuizOptionModel> Options { get; set; } = new();
    }

    public class QuizQuestionRequest : QuizQuestionModel { }

    // ─── Final Exam ──────────────────────────────────────────────────────────────

    public class ExamOptionModel
    {
        public int ExamOptionID { get; set; }
        public int ExamQuestionID { get; set; }
        public string OptionText { get; set; } = "";
        public bool IsCorrect { get; set; } = false;
        public int SortOrder { get; set; } = 0;
    }

    public class ExamQuestionModel
    {
        public int ExamQuestionID { get; set; }
        public int ExamID { get; set; }
        public string QuestionText { get; set; } = "";
        public string QuestionType { get; set; } = "single";
        public int SortOrder { get; set; } = 0;
        public string? Explanation { get; set; }
        public List<ExamOptionModel> Options { get; set; } = new();
    }

    public class FinalExamModel
    {
        public int ExamID { get; set; }
        public int CourseID { get; set; }
        public int PassMark { get; set; } = 70;
        public bool CertificateEnabled { get; set; } = true;
        public bool MockTestEnabled { get; set; } = true;
        public int? TimeLimitSecs { get; set; }
        public int? MaxAttempts { get; set; }
        public List<ExamQuestionModel> Questions { get; set; } = new();
    }

    public class FinalExamRequest : FinalExamModel { }

    // ─── Publish ─────────────────────────────────────────────────────────────────

    public class PublishCourseRequest
    {
        /// <summary>publish | submit-for-review | unpublish</summary>
        public string Action { get; set; } = "submit-for-review";
        public string UpdatedBy { get; set; } = "Admin";
    }

    // ─── Cover Image ─────────────────────────────────────────────────────────────

    public class CoverImageResponse
    {
        public string CoverImagePath { get; set; } = "";
        public string CoverImageUrl { get; set; } = "";
    }

    // ─── Full Course (GET full) ───────────────────────────────────────────────────

    public class LessonDetailDto
    {
        public int LessonID { get; set; }
        public string LessonTitle { get; set; } = "";
        public string LessonType { get; set; } = "";
        public int LessonSort { get; set; }
        public bool IsPreview { get; set; }
        // Video
        public string? VideoSource { get; set; }
        public string? VideoUrl { get; set; }
        public string? VideoFilePath { get; set; }
        public int? DurationSeconds { get; set; }
        // Reading
        public string? ReadingContent { get; set; }
        public int? EstimatedMinutes { get; set; }
        // Quiz
        public int? QuizLessonID { get; set; }
        public int? QuizPassMark { get; set; }
        public int? QuizTimeLimit { get; set; }
    }

    public class SectionDetailDto
    {
        public int SectionID { get; set; }
        public int CourseID { get; set; }
        public string SectionTitle { get; set; } = "";
        public int SectionSort { get; set; }
        public List<LessonDetailDto> Lessons { get; set; } = new();
    }

    public class FullCourseResponse
    {
        public Course? Course { get; set; }
        public List<SectionDetailDto> Sections { get; set; } = new();
        public FinalExamModel? FinalExam { get; set; }
    }
}
