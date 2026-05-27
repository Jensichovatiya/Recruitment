using System;

namespace candidate.API.Models
{
    public class CandidateProfileDto
    {
        public int CandidateId { get; set; }
        public string Username { get; set; } = "";
        public string FirstName { get; set; } = "";
        public string LastName { get; set; } = "";
        public string Email { get; set; } = "";
        public string? Phone { get; set; }
        public string? Location { get; set; }
        public string? Dob { get; set; }
        public string? Headline { get; set; }
        public string? About { get; set; }
        public string? Website { get; set; }
        public string? Linkedin { get; set; }
        public string? Github { get; set; }
        public string? Portfolio { get; set; }
        public string? Experience { get; set; } // JSON String
        public string? Education { get; set; } // JSON String
        public string? Projects { get; set; } // JSON String
        public string? Skills { get; set; } // JSON String
        public string? Languages { get; set; } // JSON String
        public bool Enable2FA_TOTP { get; set; }
        public bool Enable2FA_SMS { get; set; }
        public bool Enable2FA_Email { get; set; }
        public bool Email_JobMatch { get; set; }
        public bool Email_AppStatus { get; set; }
        public bool Email_RecruiterMsg { get; set; }
        public bool Email_CourseRec { get; set; }
        public bool Email_Marketing { get; set; }
        public bool Push_Notifications { get; set; }
        public bool Push_WhatsApp { get; set; }
        public bool Push_SMS { get; set; }
        public bool Visibility_Public { get; set; }
        public bool Visibility_Experience { get; set; }
        public bool Visibility_Education { get; set; }
        public bool Visibility_HideEmployer { get; set; }
        public bool Cookie_Personalization { get; set; }
        public bool Cookie_Cookies { get; set; }
        public bool Cookie_Marketing { get; set; }
        public string? Gstin { get; set; }
        public string? Status { get; set; }
        public int Progress { get; set; }
        public string? Course { get; set; }
        public string? ResumeMetadata { get; set; }
        public string? ResumeUrl { get; set; }
        public DateTime CreatedDate { get; set; }
    }
}
