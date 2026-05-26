using System;

namespace candidate.API.Models
{
    public class Course
    {
        public int CourseID { get; set; }
        public Guid? Guid { get; set; }

        // Basic Info
        public string CourseTitle { get; set; } = "";
        public string? Subtitle { get; set; }
        public string? Description { get; set; }
        public string? Category { get; set; }
        public string? Level { get; set; }
        public string? Language { get; set; }
        public string? CoverImage { get; set; }
        public int? Students { get; set; }
        public decimal? Rating { get; set; }
        public string? Tutor { get; set; }

        // Curriculum & Exam (Stored as JSON)
        public string? CurriculumData { get; set; }
        public string? ExamData { get; set; }

        // Pricing
        public bool IsPaid { get; set; } = true;
        public decimal? Price { get; set; }
        public decimal? Discount { get; set; }

        // Settings
        public bool AllowQA { get; set; } = true;
        public bool EnableForum { get; set; } = true;
        public bool AllowDownloads { get; set; } = true;
        public bool DripFeed { get; set; } = false;
        public bool AutoCaptions { get; set; } = false;

        // Mandatory Columns
        public bool IsActive { get; set; } = true;
        public bool IsDeleted { get; set; } = false;
        public string? CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public string? UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public string? SourceFrom { get; set; }
    }

    public class CourseRequest : Course
    {
    }

    public class CourseResponse
    {
        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; } = "";
        public int CourseID { get; set; }
        public Course? CourseDetail { get; set; }
    }
}
