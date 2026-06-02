using System;

namespace tutor.API.Models
{
    public class TutorApplication
    {
        public int TutorID { get; set; }
        public Guid? Guid { get; set; }

        // Step 1
        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public string? LinkedInURL { get; set; }
        public string? WhyTeach { get; set; }

        // Step 2
        public string? PrimaryExpertise { get; set; }
        public int? YearsExperience { get; set; }
        public string? NotableClients { get; set; }
        public string? TeachingHistory { get; set; }

        // Step 3
        public string? CourseTitle { get; set; }
        public string? ShortDescription { get; set; }
        public string? CourseOutline { get; set; }
        public string? SampleVideoURL { get; set; }

        // Step 4
        public string? CountryOfResidence { get; set; }
        public string? TaxID { get; set; }
        public string? PayoutMethod { get; set; }

        // Profile details
        public string? Handle { get; set; }
        public string? AvatarUrl { get; set; }
        public string? Headline { get; set; }
        public string? Bio { get; set; }
        public string? Location { get; set; }
        public string? Timezone { get; set; }
        public string? PrimaryLanguage { get; set; }
        public string? SpokenLanguages { get; set; }
        public string? Expertise { get; set; }
        public string? Website { get; set; }
        public string? GitHub { get; set; }
        public string? Twitter { get; set; }
        public bool EmailVerified { get; set; } = true;
        public string? Phone { get; set; }
        public bool PhoneVerified { get; set; } = true;
        public bool IdentityVerified { get; set; } = false;
        public bool ExpertVerified { get; set; } = true;
        public string Visibility { get; set; } = "public";

        // Mandatory Columns
        public bool IsActive { get; set; } = true;
        public bool IsDeleted { get; set; } = false;
        public string? CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public string? UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public string? SourceFrom { get; set; }
    }

    public class TutorApplicationRequest : TutorApplication
    {
    }

    public class TutorApplicationResponse
    {
        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; } = "";
        public int TutorID { get; set; }
        public TutorApplication? TutorApplicationDetail { get; set; }
    }
}
