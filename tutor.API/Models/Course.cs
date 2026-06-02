using System;

namespace tutor.API.Models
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
        public string? TutorBio { get; set; }
        public string[] WhatYoullLearn { get; set; } = new string[0];
        public string[] Requirements { get; set; } = new string[0];

        // Curriculum (Normalized)
        public System.Collections.Generic.List<CourseSection> Sections { get; set; } = new System.Collections.Generic.List<CourseSection>();
        
        // Curriculum Raw Data
        public string? CurriculumData { get; set; }
        
        // Exam
        public string? ExamData { get; set; }

        public System.Collections.Generic.List<ReviewDto> Reviews { get; set; } = new System.Collections.Generic.List<ReviewDto>();
        public System.Collections.Generic.List<QaDto> QA { get; set; } = new System.Collections.Generic.List<QaDto>();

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
        public string Status { get; set; } = "Draft";
        public bool IsActive { get; set; } = true;
        public bool IsDeleted { get; set; } = false;
        public string? CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public string? UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public string? SourceFrom { get; set; }
    }

    public class CourseSection
    {
        [System.Text.Json.Serialization.JsonPropertyName("id")]
        public string Id { get; set; } = "";
        
        [System.Text.Json.Serialization.JsonPropertyName("title")]
        public string Title { get; set; } = "";
        
        [System.Text.Json.Serialization.JsonPropertyName("lessons")]
        public System.Collections.Generic.List<CourseLesson> Lessons { get; set; } = new System.Collections.Generic.List<CourseLesson>();
    }

    public class CourseLesson
    {
        [System.Text.Json.Serialization.JsonPropertyName("id")]
        public string Id { get; set; } = "";
        
        [System.Text.Json.Serialization.JsonPropertyName("title")]
        public string Title { get; set; } = "";
        
        [System.Text.Json.Serialization.JsonPropertyName("type")]
        public string Type { get; set; } = "";
        
        [System.Text.Json.Serialization.JsonPropertyName("duration")]
        public string? Duration { get; set; }
        
        [System.Text.Json.Serialization.JsonPropertyName("isFreePreview")]
        public bool IsFreePreview { get; set; }
        
        [System.Text.Json.Serialization.JsonPropertyName("url")]
        public string? Url { get; set; }
        
        [System.Text.Json.Serialization.JsonPropertyName("content")]
        public string? Content { get; set; }
        
        [System.Text.Json.Serialization.JsonPropertyName("description")]
        public string? Description { get; set; }
        
        [System.Text.Json.Serialization.JsonPropertyName("testId")]
        public int? TestId { get; set; }
        
        [System.Text.Json.Serialization.JsonPropertyName("resources")]
        public System.Collections.Generic.List<CourseResource>? Resources { get; set; }
    }

    public class CourseResource
    {
        [System.Text.Json.Serialization.JsonPropertyName("name")]
        public string Name { get; set; } = "";
        
        [System.Text.Json.Serialization.JsonPropertyName("url")]
        public string Url { get; set; } = "";
    }

    public class ReviewDto
    {
        public string Name { get; set; } = "";
        public int Rating { get; set; }
        public string Text { get; set; } = "";
        public string Date { get; set; } = "";
    }

    public class QaDto
    {
        public string Question { get; set; } = "";
        public string Answer { get; set; } = "";
        public string User { get; set; } = "";
        public string Date { get; set; } = "";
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
    public class DropdownItem
    {
        public string Value { get; set; } = "";
        public string Text { get; set; } = "";
    }

    public class DropdownDataResponse
    {
        public List<DropdownItem> Categories { get; set; } = new List<DropdownItem>();
        public List<DropdownItem> Levels { get; set; } = new List<DropdownItem>();
        public List<DropdownItem> Languages { get; set; } = new List<DropdownItem>();
    }
}
