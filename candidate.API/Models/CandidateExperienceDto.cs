namespace candidate.API.Models
{
    public class CandidateExperienceDto
    {
        public int ExperienceId { get; set; }
        public int CandidateId { get; set; }
        public string Role { get; set; } = "";
        public string Company { get; set; } = "";
        public string FromDate { get; set; } = "";
        public string? ToDate { get; set; }
        public bool IsCurrent { get; set; }
        public string? Description { get; set; }
    }
}
