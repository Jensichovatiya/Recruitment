namespace candidate.API.Models
{
    public class CandidateProfileDto
    {
        public int CandidateId { get; set; }
        public string? Guid { get; set; }           // Used by Recruitment as primary identifier
        public string? CreatedFrom { get; set; }    // 'CandidatePortal' | 'Recruitment'
        public string? SourceFrom { get; set; }     // Source of registration
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Location { get; set; }
        public string? Dob { get; set; }
        public string? Headline { get; set; }
        public string? About { get; set; }
        public string? Website { get; set; }
        public string? Linkedin { get; set; }
        public string? Github { get; set; }
        public string? Portfolio { get; set; }
        public string? Experience { get; set; }
        public string? Education { get; set; }
        public string? Projects { get; set; }
        public string? Skills { get; set; }
        public string? Languages { get; set; }
        public string? ResumeMetadata { get; set; }
        public string? ProfilePhoto { get; set; }
        public string? Username { get; set; }
        public bool IsDeleted { get; set; }
        public string? CreatedDate { get; set; }
        public string? UpdatedDate { get; set; }
    }
}

