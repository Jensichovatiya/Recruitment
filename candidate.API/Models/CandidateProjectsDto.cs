namespace candidate.API.Models
{
    public class CandidateProjectsDto
    {
        public int ProjectId { get; set; }
        public int CandidateId { get; set; }
        public string Title { get; set; } = "";
        public string? Tech { get; set; }
        public string? Link { get; set; }
        public string? CompletedOn { get; set; }
        public string? Description { get; set; }
    }
}
