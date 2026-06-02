namespace candidate.API.Models
{
    public class CandidateCourseDto
    {
        public string Id { get; set; } = "";
        public string Title { get; set; } = "";
        public string Tutor { get; set; } = "";
        public string Category { get; set; } = "";
        public string Level { get; set; } = "Beginner";
        public double Rating { get; set; } = 0.0;
        public int Students { get; set; } = 0;
        public int Lessons { get; set; } = 0;
        public int Hours { get; set; } = 0;
        public decimal? Price { get; set; }
        public bool IsPaid { get; set; } = false;
        public string ThumbColor { get; set; } = "#3b82f6";
        public string[] Tags { get; set; } = new string[0];
        public string? Language { get; set; }
        public string? CouponCode { get; set; }
        public bool Enrolled { get; set; } = false;
        public int Progress { get; set; } = 0;
        public bool CertificateAvailable { get; set; } = false;
        public string? CurriculumData { get; set; }
        public string? ExamData { get; set; }
        public string? Description { get; set; }
        public string? CoverImage { get; set; }
        public string[] WhatYoullLearn { get; set; } = new string[0];
        public string[] Requirements { get; set; } = new string[0];
        public string? TutorBio { get; set; }
        public string? TutorProfileImage { get; set; }
        public string? ShortDescription { get; set; }
        public string? SampleVideoUrl { get; set; }
        public string? CourseOutline { get; set; }
        public string? PrimaryExpertise { get; set; }
        public int? YearsExperience { get; set; }
        public string? NotableEmployers { get; set; }
        public string? WhyTeach { get; set; }
        public System.Collections.Generic.List<ReviewDto> Reviews { get; set; } = new System.Collections.Generic.List<ReviewDto>();
        public System.Collections.Generic.List<QaDto> QA { get; set; } = new System.Collections.Generic.List<QaDto>();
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
}
