using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class PipelineRequest
    {
        [JsonProperty("pipelineId")]
        public long PipelineId { get; set; }
        [JsonProperty("name")]
        public string Name { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
        [JsonProperty("isDefaultPipeline")]
        public bool? IsDefaultPipeline { get; set; }
        [JsonProperty("defaultSlaHours")]
        public int? DefaultSlaHours { get; set; }
        [JsonProperty("autoRejectAfterDays")]
        public int? AutoRejectAfterDays { get; set; }
        [JsonProperty("enableSlaAlerts")]
        public bool? EnableSlaAlerts { get; set; }
        [JsonProperty("enableAutoReject")]
        public bool? EnableAutoReject { get; set; }
        [JsonProperty("emailOnStageChange")]
        public bool? EmailOnStageChange { get; set; }
        [JsonProperty("notifyHiringManager")]
        public bool? NotifyHiringManager { get; set; }
        [JsonProperty("dailyPipelineDigest")]
        public bool? DailyPipelineDigest { get; set; }
        [JsonProperty("minScoreToAdvance")]
        public int? MinScoreToAdvance { get; set; }
        [JsonProperty("autoRejectBelowScore")]
        public int? AutoRejectBelowScore { get; set; }
        [JsonProperty("weightedScoring")]
        public bool? WeightedScoring { get; set; }
        [JsonProperty("requireFeedbackPerStage")]
        public bool? RequireFeedbackPerStage { get; set; }
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
        [JsonProperty("stages")]
        public List<PipelineStageRequest> Stages { get; set; }
    }

    public class PipelineResponse
    {
        [JsonProperty("pipelineId")]
        public long PipelineId { get; set; }
        [JsonProperty("name")]
        public string Name { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
        [JsonProperty("isDefaultPipeline")]
        public bool? IsDefaultPipeline { get; set; }
        [JsonProperty("totalInPipeline")]
        public int? TotalInPipeline { get; set; }
        [JsonProperty("conversionRate")]
        public int? ConversionRate { get; set; }
        [JsonProperty("avgTimePerStage")]
        public double? AvgTimePerStage { get; set; }
        [JsonProperty("bottleneckStageName")]
        public string BottleneckStageName { get; set; }
        [JsonProperty("jobsCount")]
        public int? JobsCount { get; set; }
        [JsonProperty("defaultSlaHours")]
        public int? DefaultSlaHours { get; set; }
        [JsonProperty("autoRejectAfterDays")]
        public int? AutoRejectAfterDays { get; set; }
        [JsonProperty("enableSlaAlerts")]
        public bool? EnableSlaAlerts { get; set; }
        [JsonProperty("enableAutoReject")]
        public bool? EnableAutoReject { get; set; }
        [JsonProperty("emailOnStageChange")]
        public bool? EmailOnStageChange { get; set; }
        [JsonProperty("notifyHiringManager")]
        public bool? NotifyHiringManager { get; set; }
        [JsonProperty("dailyPipelineDigest")]
        public bool? DailyPipelineDigest { get; set; }
        [JsonProperty("minScoreToAdvance")]
        public int? MinScoreToAdvance { get; set; }
        [JsonProperty("autoRejectBelowScore")]
        public int? AutoRejectBelowScore { get; set; }
        [JsonProperty("weightedScoring")]
        public bool? WeightedScoring { get; set; }
        [JsonProperty("requireFeedbackPerStage")]
        public bool? RequireFeedbackPerStage { get; set; }
        [JsonProperty("isDeleted")]
        public bool? IsDeleted { get; set; }
        [JsonProperty("createdBy")]
        public string CreatedBy { get; set; }
        [JsonProperty("createdDate")]
        public DateTime? CreatedDate { get; set; }
        [JsonProperty("updatedBy")]
        public string UpdatedBy { get; set; }
        [JsonProperty("updatedDate")]
        public DateTime? UpdatedDate { get; set; }
        [JsonProperty("createdFrom")]
        public string CreatedFrom { get; set; }
        [JsonProperty("updatedFrom")]
        public string UpdatedFrom { get; set; }
        [JsonProperty("resultStatus")]
        public int ResultStatus { get; set; }
        [JsonProperty("resultMessage")]
        public string ResultMessage { get; set; }
        [JsonProperty("stages")]
        public List<StageDto> Stages { get; set; } = new List<StageDto>();
        [JsonProperty("candidates")]
        public List<CandidateResponse> Candidates { get; set; } = new List<CandidateResponse>();
    }

    public class PipelineStageRequest
    {
        [JsonProperty("pipelineId")]
        public long PipelineId { get; set; }
        [JsonProperty("stageId")]
        public long StageId { get; set; }
        [JsonProperty("name")]
        public string Name { get; set; }
        [JsonProperty("color")]
        public string Color { get; set; }
        [JsonProperty("colorCode")]
        public string ColorCode { get; set; }
        [JsonProperty("displayOrder")]
        public int DisplayOrder { get; set; }
        [JsonProperty("order")]
        public int Order { get; set; }
        [JsonProperty("slaHours")]
        public int? SlaHours { get; set; }
        [JsonProperty("autoRejectDays")]
        public int? AutoRejectDays { get; set; }
        [JsonProperty("requireQuiz")]
        public bool? RequireQuiz { get; set; }
        [JsonProperty("quizId")]
        public string QuizId { get; set; }
        [JsonProperty("requireInterview")]
        public bool? RequireInterview { get; set; }
        [JsonProperty("interviewType")]
        public string InterviewType { get; set; }
        [JsonProperty("requireApproval")]
        public bool? RequireApproval { get; set; }
        [JsonProperty("approver")]
        public string Approver { get; set; }
        [JsonProperty("autoEmail")]
        public bool? AutoEmail { get; set; }
        [JsonProperty("emailTemplate")]
        public string EmailTemplate { get; set; }
    }

    public class PipelineStageDto
    {
        public long Id { get; set; }
        public string Name { get; set; }
        public int SortOrder { get; set; }
    }

    public class PipelineStageLookupsDto
    {
        [JsonProperty("stages")]
        public List<PipelineStageDto> Stages { get; set; } = new List<PipelineStageDto>();
        [JsonProperty("quizzes")]
        public List<LookupItemDto> Quizzes { get; set; } = new List<LookupItemDto>();
        [JsonProperty("interviewTypes")]
        public List<LookupItemDto> InterviewTypes { get; set; } = new List<LookupItemDto>();
        [JsonProperty("approverRoles")]
        public List<LookupItemDto> ApproverRoles { get; set; } = new List<LookupItemDto>();
    }

    // New DTOs for Multi-Pipeline Recruitment Workflow API
    public class StageDto
    {
        [JsonProperty("id")]
        public long Id { get; set; }

        [JsonProperty("stageId")]
        public long StageId { get; set; }

        [JsonProperty("pipelineId")]
        public long PipelineId { get; set; }

        [JsonProperty("name")]
        public string Name { get; set; }

        [JsonProperty("stageName")]
        public string StageName { get; set; }

        [JsonProperty("color")]
        public string Color { get; set; }

        [JsonProperty("colorCode")]
        public string ColorCode { get; set; }

        [JsonProperty("candidateCount")]
        public int CandidateCount { get; set; }

        [JsonProperty("order")]
        public int Order { get; set; }

        [JsonProperty("slaHours")]
        public int SlaHours { get; set; }

        [JsonProperty("autoRejectDays")]
        public int AutoRejectDays { get; set; }

        [JsonProperty("requireQuiz")]
        public bool RequireQuiz { get; set; }

        [JsonProperty("quizId")]
        public string QuizId { get; set; }

        [JsonProperty("requireInterview")]
        public bool RequireInterview { get; set; }

        [JsonProperty("interviewType")]
        public string InterviewType { get; set; }

        [JsonProperty("requireApproval")]
        public bool RequireApproval { get; set; }

        [JsonProperty("approver")]
        public string Approver { get; set; }

        [JsonProperty("autoEmail")]
        public bool AutoEmail { get; set; }

        [JsonProperty("emailTemplate")]
        public string EmailTemplate { get; set; }

        [JsonProperty("avgTimeInStage")]
        public double AvgTimeInStage { get; set; }

        [JsonProperty("candidates")]
        public List<CandidateResponse> Candidates { get; set; } = new List<CandidateResponse>();
    }

    public class PipelineDto
    {
        [JsonProperty("pipelineId")]
        public int PipelineId { get; set; }

        [JsonProperty("name")]
        public string Name { get; set; }

        [JsonProperty("isDefault")]
        public bool IsDefault { get; set; }

        [JsonProperty("jobsCount")]
        public int JobsCount { get; set; }

        [JsonProperty("stages")]
        public List<StageDto> Stages { get; set; } = new List<StageDto>();
    }

    public class PipelineTemplateDto
    {
        [JsonProperty("pipelineId")]
        public long PipelineId { get; set; }

        [JsonProperty("pipelineName")]
        public string PipelineName { get; set; }

        [JsonProperty("isDefault")]
        public bool IsDefault { get; set; }

        [JsonProperty("totalStages")]
        public int TotalStages { get; set; }

        [JsonProperty("jobsUsingCount")]
        public int JobsUsingCount { get; set; }

        [JsonProperty("stages")]
        public List<PipelineStageTemplateDto> Stages { get; set; } = new List<PipelineStageTemplateDto>();
    }

    public class PipelineStageTemplateDto
    {
        [JsonProperty("stageId")]
        public int StageId { get; set; }

        [JsonProperty("stageName")]
        public string StageName { get; set; }

        [JsonProperty("colorCode")]
        public string ColorCode { get; set; }
    }

    public class AssignPipelineRequest
    {
        [JsonProperty("jobId")]
        public long JobId { get; set; }

        [JsonProperty("pipelineId")]
        public long PipelineId { get; set; }

        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
    }

    public class AssignPipelineResponse
    {
        [JsonProperty("jobId")]
        public long JobId { get; set; }

        [JsonProperty("pipelineId")]
        public long PipelineId { get; set; }

        [JsonProperty("pipelineName")]
        public string PipelineName { get; set; }

        [JsonProperty("totalStages")]
        public int TotalStages { get; set; }

        [JsonProperty("jobsUsingCount")]
        public int JobsUsingCount { get; set; }

        [JsonProperty("stages")]
        public List<PipelineStageTemplateDto> Stages { get; set; } = new List<PipelineStageTemplateDto>();
    }

    // New DTOs for Pipeline Dashboard Details API (Nested Structure)
    public class PipelineDashboardCandidateDto
    {
        [JsonProperty("id")]
        public int Id { get; set; }

        [JsonProperty("name")]
        public string Name { get; set; }

        [JsonProperty("role")]
        public string Role { get; set; }

        [JsonProperty("daysInStage")]
        public string DaysInStage { get; set; }

        [JsonProperty("score")]
        public string Score { get; set; }

        [JsonProperty("isOverdue")]
        public bool IsOverdue { get; set; }

        [JsonProperty("designation")]
        public string Designation { get; set; }

        [JsonProperty("email")]
        public string Email { get; set; }

        [JsonProperty("phone")]
        public string Phone { get; set; }
    }

    public class PipelineDashboardBoardDto
    {
        [JsonProperty("stageName")]
        public string StageName { get; set; }

        [JsonProperty("count")]
        public int Count { get; set; }

        [JsonProperty("color")]
        public string Color { get; set; }

        [JsonProperty("sla")]
        public string Sla { get; set; }

        [JsonProperty("candidates")]
        public List<PipelineDashboardCandidateDto> Candidates { get; set; } = new List<PipelineDashboardCandidateDto>();
    }

    public class PipelineDashboardAnalyticsDto
    {
        [JsonProperty("totalCandidates")]
        public int TotalCandidates { get; set; }

        [JsonProperty("conversionRate")]
        public string ConversionRate { get; set; }

        [JsonProperty("avgTime")]
        public string AvgTime { get; set; }

        [JsonProperty("bottleneck")]
        public string Bottleneck { get; set; }
    }

    public class PipelineDashboardResponseDto
    {
        [JsonProperty("analytics")]
        public PipelineDashboardAnalyticsDto Analytics { get; set; }

        [JsonProperty("board")]
        public List<PipelineDashboardBoardDto> Board { get; set; } = new List<PipelineDashboardBoardDto>();
    }

    public class DuplicatePipelineResponse
    {
        [JsonProperty("newPipelineId")]
        public long NewPipelineId { get; set; }

        [JsonProperty("pipelineName")]
        public string PipelineName { get; set; }

        [JsonProperty("isDefault")]
        public bool IsDefault { get; set; }

        [JsonProperty("totalStages")]
        public int TotalStages { get; set; }

        [JsonProperty("jobsUsingCount")]
        public int JobsUsingCount { get; set; }

        [JsonProperty("stages")]
        public List<PipelineStageTemplateDto> Stages { get; set; } = new List<PipelineStageTemplateDto>();
    }

    public class InterviewScheduleRequest
    {
        public long CandidateId { get; set; }
        public long? JobId { get; set; }
        public int StageId { get; set; }
        public long InterviewerId { get; set; }
        public string InterviewDate { get; set; }
        public string StartTime { get; set; }
        public string EndTime { get; set; }
        public string MeetingLink { get; set; }
    }
}
