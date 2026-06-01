using System;
using System.Collections.Generic;

namespace candidate.API.Models
{
    public class CandidateApplicationDto
    {
        public long ApplicationId { get; set; }
        public long CandidateId { get; set; }
        public long JobId { get; set; }
        public string JobTitle { get; set; }
        public string Location { get; set; }
        public string Department { get; set; }
        public string StageName { get; set; }
        public long? StageId { get; set; }
        public DateTime? AppliedDate { get; set; }
        public string Status { get; set; }
        public int? Rating { get; set; }
    }

    public class ApplicationTimelineEventDto
    {
        public long EventId { get; set; }
        public long? StageId { get; set; }
        public string StageName { get; set; }
        public string EventType { get; set; }
        public string EventTitle { get; set; }
        public string EventDescription { get; set; }
        public string PerformedBy { get; set; }
        public DateTime? CreatedAt { get; set; }
    }

    public class ApplicationTimelineGroupDto
    {
        public long? StageId { get; set; }
        public string StageName { get; set; }
        public string Status { get; set; } // e.g., 'completed', 'in_progress', 'upcoming'
        public List<ApplicationTimelineEventDto> Events { get; set; } = new List<ApplicationTimelineEventDto>();
    }
    public class JobPipelineStageDto
    {
        public long StageId { get; set; }
        public string StageName { get; set; }
        public int DisplayOrder { get; set; }
    }
}
