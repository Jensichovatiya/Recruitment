namespace candidate.API.Models
{
    public class CandidateEducationDto
    {
        public int EducationId { get; set; }
        public int CandidateId { get; set; }
        public string Degree { get; set; } = "";
        public string School { get; set; } = "";
        public string? Field { get; set; }
        public string FromDate { get; set; } = "";
        public string? ToDate { get; set; }
        public bool IsCurrent { get; set; }
        public string? Grade { get; set; }
        public string? Description { get; set; }
    }
}
