using System;

namespace tutor.API.Models
{
    public class CertificateModel
    {
        public int CertificateID { get; set; }
        public string CertificateNumber { get; set; }
        public Guid Guid { get; set; }
        public int CandidateID { get; set; }
        public string CertificateName { get; set; }
        public string Issuer { get; set; }
        public string TutorName { get; set; }
        public DateTime IssuedOn { get; set; }
        public string Category { get; set; }
        public string CourseID { get; set; }
        public int? Score { get; set; }
        public string Color { get; set; }
    }
}
