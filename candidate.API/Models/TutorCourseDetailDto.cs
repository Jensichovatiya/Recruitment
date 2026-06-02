using System;
using System.Collections.Generic;

namespace candidate.API.Models
{
    public class TutorCourseDetailDto
    {
        public int CourseID { get; set; }
        public string? Guid { get; set; }
        public string? CourseTitle { get; set; }
        public string? Subtitle { get; set; }
        public string? Description { get; set; }
        public string? Category { get; set; }
        public string? Level { get; set; }
        public string? Language { get; set; }
        public string? CoverImage { get; set; }
        public string? TutorBio { get; set; }
        public List<string> WhatYoullLearn { get; set; } = new List<string>();
        public List<string> Requirements { get; set; } = new List<string>();
        public string? CurriculumData { get; set; }
        public string? ExamData { get; set; }
        public List<ReviewDto> Reviews { get; set; } = new List<ReviewDto>();
        public List<QaDto> Qa { get; set; } = new List<QaDto>();
        public bool IsPaid { get; set; }
        public decimal? Price { get; set; }
        public decimal? Discount { get; set; }
        public bool AllowQA { get; set; }
        public bool EnableForum { get; set; }
        public bool AllowDownloads { get; set; }
        public bool DripFeed { get; set; }
        public bool AutoCaptions { get; set; }
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
    }

    public class TutorApiResponse<T>
    {
        public bool Success { get; set; }
        public string? Message { get; set; }
        public T? Data { get; set; }
        public List<string>? Errors { get; set; }
        public int StatusCode { get; set; }
    }
}
