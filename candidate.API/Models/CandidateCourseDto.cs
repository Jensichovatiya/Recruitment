namespace candidate.API.Models
{
    public class CandidateCourseDto
    {
        public string Id { get; set; } = "";
        public string Title { get; set; } = "";
        public string Tutor { get; set; } = "Aman Sharma"; // Default or joined from Tutor table
        public string Category { get; set; } = "";
        public string Level { get; set; } = "Beginner"; // Beginner, Intermediate, Advanced
        public double Rating { get; set; } = 4.5;
        public int Students { get; set; } = 1200;
        public int Lessons { get; set; } = 50;
        public int Hours { get; set; } = 20;
        public decimal Price { get; set; }
        public string ThumbColor { get; set; } = "#3b82f6";
        public string[] Tags { get; set; } = new string[] { "Web Dev" };
        public bool Enrolled { get; set; } = false;
        public int Progress { get; set; } = 0;
        public bool CertificateAvailable { get; set; } = true;
        public string? CurriculumData { get; set; }
        public string? ExamData { get; set; }
        public string? Description { get; set; }
        public string[] WhatYoullLearn { get; set; } = new string[0];
        public string[] Requirements { get; set; } = new string[0];
        public string? TutorBio { get; set; }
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
