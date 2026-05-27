using System;

namespace tutor.API.Models
{
    public class MentoringSession
    {
        public int SessionID { get; set; }
        public int TutorID { get; set; }
        public string Topic { get; set; } = "";
        public string? Expertise { get; set; }
        public decimal? Rate { get; set; }
        public string? When { get; set; }
        public string? Duration { get; set; }
        public string? Type { get; set; }
        public bool? IsActive { get; set; }
        public bool? IsDeleted { get; set; }
        public DateTime? CreatedDate { get; set; }
        
        // Extended property
        public string? TutorName { get; set; }
    }

    public class MentoringRequest : MentoringSession
    {
    }

    public class MentoringResponse
    {
        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; } = "";
        public int SessionID { get; set; }
        public MentoringSession? SessionDetail { get; set; }
    }
}
