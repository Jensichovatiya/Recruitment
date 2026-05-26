using System.Collections.Generic;

namespace tutor.API.Models
{
    public class TrustSafetyResponse
    {
        public int HealthScore { get; set; }
        public string HealthStatus { get; set; }
        public List<TSReportDto> Reports { get; set; } = new List<TSReportDto>();
        public List<TSStrikeDto> Strikes { get; set; } = new List<TSStrikeDto>();
        public List<TSReviewDto> Reviews { get; set; } = new List<TSReviewDto>();
    }

    public class TSReportDto
    {
        public string Id { get; set; }
        public string ReportedAt { get; set; }
        public string ReportedBy { get; set; }
        public string TargetType { get; set; }
        public string TargetTitle { get; set; }
        public string Reason { get; set; }
        public string Details { get; set; }
        public string Status { get; set; }
        public string Outcome { get; set; }
    }

    public class TSStrikeDto
    {
        public string Id { get; set; }
        public string IssuedAt { get; set; }
        public string Policy { get; set; }
        public string Severity { get; set; }
        public string Description { get; set; }
        public string ExpiresAt { get; set; }
        public bool Appealable { get; set; }
        public bool IsAppealed { get; set; }
    }

    public class TSReviewDto
    {
        public string Id { get; set; }
        public string CourseTitle { get; set; }
        public string SubmittedAt { get; set; }
        public string Status { get; set; }
        public string Reviewer { get; set; }
        public string EstimatedDecisionAt { get; set; }
        public string Notes { get; set; }
    }

    public class TSReportInput
    {
        public int TutorId { get; set; }
        public string IssueType { get; set; }
        public string Target { get; set; }
        public string Details { get; set; }
    }

    public class TSAppealInput
    {
        public int TutorId { get; set; }
        public string StrikeId { get; set; }
        public string AppealReason { get; set; }
    }
}
