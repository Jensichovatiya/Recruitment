namespace candidate.API.Models
{
    public class CourseQuestionDto
    {
        public int Id { get; set; }
        public int CourseId { get; set; }
        public string? SectionId { get; set; }
        public string? LessonId { get; set; }
        public int CandidateId { get; set; }
        public string Title { get; set; } = null!;
        public string Body { get; set; } = null!;
        public bool IsResolved { get; set; }
        public bool IsPinned { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        public string CandidateName { get; set; } = null!; // Fetched via JOIN
        public string CandidateAvatar { get; set; } = null!; // Fetched via JOIN

        public List<CourseQuestionReplyDto> Replies { get; set; } = new List<CourseQuestionReplyDto>();
        public List<CourseQuestionAttachmentDto> Attachments { get; set; } = new List<CourseQuestionAttachmentDto>();
    }

    public class CourseQuestionReplyDto
    {
        public int Id { get; set; }
        public int QuestionId { get; set; }
        public int UserId { get; set; }
        public string UserRole { get; set; } = null!;
        public string Body { get; set; } = null!;
        public bool IsAcceptedAnswer { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        public string UserName { get; set; } = null!; // Fetched via JOIN
        public string UserAvatar { get; set; } = null!; // Fetched via JOIN
        public List<CourseQuestionAttachmentDto> Attachments { get; set; } = new List<CourseQuestionAttachmentDto>();
    }

    public class CourseQuestionAttachmentDto
    {
        public int Id { get; set; }
        public int EntityId { get; set; }
        public string EntityType { get; set; } = null!;
        public string FileName { get; set; } = null!;
        public string FileUrl { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
    }

    public class CreateCourseQuestionDto
    {
        public int CourseId { get; set; }
        public string? SectionId { get; set; }
        public string? LessonId { get; set; }
        public int CandidateId { get; set; }
        public string Title { get; set; } = null!;
        public string Body { get; set; } = null!;
        public List<CreateAttachmentDto>? Attachments { get; set; }
    }

    public class CreateCourseQuestionReplyDto
    {
        public int QuestionId { get; set; }
        public int UserId { get; set; }
        public string UserRole { get; set; } = null!;
        public string Body { get; set; } = null!;
        public List<CreateAttachmentDto>? Attachments { get; set; }
    }

    public class CreateAttachmentDto
    {
        public string FileName { get; set; } = null!;
        public string FileUrl { get; set; } = null!;
    }
}
