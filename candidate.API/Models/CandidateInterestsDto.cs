using System;
using System.Collections.Generic;

namespace candidate.API.Models
{
    public class CandidateInterestsDto
    {
        public int CandidateId { get; set; }
        public bool OpenToWork { get; set; } = true;
        public string? NoticePeriod { get; set; }
        public string? AvailableFrom { get; set; }
        public int YearsOfExperience { get; set; }
        public int SalaryMin { get; set; }
        public int SalaryMax { get; set; }
        public bool EmailAlerts { get; set; } = true;
        public bool WhatsappAlerts { get; set; } = false;
        
        // Lists for separate tables
        public List<string> Roles { get; set; } = new List<string>();
        public List<string> Locations { get; set; } = new List<string>();
        public List<string> Industries { get; set; } = new List<string>();
        public List<string> WorkModes { get; set; } = new List<string>();
        public List<string> CompanySizes { get; set; } = new List<string>();
    }

    public class LookupDto
    {
        public string LookupType { get; set; } = "";
        public string LookupValue { get; set; } = "";
    }
}
