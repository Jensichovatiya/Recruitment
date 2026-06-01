using Newtonsoft.Json;
using System.Text.Json.Serialization;

namespace JobRequirement.API.Models
{
    public class UpdateJobPipelineRequest
    {
        public long JobId { get; set; }
        public int PipelineId { get; set; }
    }

    public class JobRequest
    {
        [JsonProperty("id")]
        [JsonPropertyName("id")]
        public string Guid { get; set; }
        [JsonProperty("jobId")]
        [JsonPropertyName("jobId")]
        public long JobId { get; set; }
        [JsonProperty("jobTitle")]
        [JsonPropertyName("jobTitle")]
        public string JobTitle { get; set; }
        [JsonProperty("locationId")]
        [JsonPropertyName("locationId")]
        public long? LocationId { get; set; }
        [JsonProperty("departmentId")]
        [JsonPropertyName("departmentId")]
        public long? DepartmentId { get; set; }
        [JsonProperty("designationId")]
        [JsonPropertyName("designationId")]
        public long? DesignationId { get; set; }
        [JsonProperty("location")]
        public string Location { get; set; }
        [JsonProperty("department")]
        public string Department { get; set; }
        [JsonProperty("employmentType")]
        [JsonPropertyName("employmentType")]
        public string EmploymentType { get; set; }
        [JsonProperty("experience")]
        [JsonPropertyName("experience")]
        public string Experience { get; set; }
        [JsonProperty("salaryRange")]
        public string SalaryRange { get; set; }
        [JsonProperty("minSalary")]
        [JsonPropertyName("minSalary")]
        public decimal MinSalary { get; set; }
        [JsonProperty("maxSalary")]
        [JsonPropertyName("maxSalary")]
        public decimal MaxSalary { get; set; }
        [JsonProperty("openings")]
        [JsonPropertyName("openings")]
        public int Openings { get; set; }
        [JsonProperty("education")]
        [JsonPropertyName("education")]
        public string Education { get; set; }
        [JsonProperty("hiringManager")]
        public string HiringManager { get; set; }
        [JsonProperty("tags")]
        [JsonPropertyName("tags")]
        public string Tags { get; set; }
        [JsonProperty("jobDescription")]
        public string JobDescription { get; set; }
        [JsonProperty("requiredSkills")]
        public string RequiredSkills { get; set; }
        [JsonProperty("niceToHaveSkills")]
        public string NiceToHaveSkills { get; set; }
        [JsonProperty("postDate")]
        public DateTime? PostDate { get; set; }
        [JsonProperty("closingDate")]
        public DateTime? ClosingDate { get; set; }
        [JsonProperty("publishToCareerPage")]
        public bool? PublishToCareerPage { get; set; }
        [JsonProperty("postToJobBoards")]
        public bool? PostToJobBoards { get; set; }
        [JsonProperty("acceptReferrals")]
        public bool? AcceptReferrals { get; set; }
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class JobResponse
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        public long JobId { get; set; }
        public string JobTitle { get; set; }
        public string Location { get; set; }
        public string Department { get; set; }
        public string Type { get; set; }
        public string Status { get; set; }
        public DateTime? PostedDate { get; set; }
        public int Applicants { get; set; }
        public int NewApplicants { get; set; }
        public int Shortlisted { get; set; }
        public string Salary { get; set; }
        public decimal MinSalary { get; set; }
        public decimal MaxSalary { get; set; }
        public string Experience { get; set; }
        public string Education { get; set; }
        public DateTime? ClosingDate { get; set; }
        public int Openings { get; set; }
        public string HiringManager { get; set; }
        public string JobDescription { get; set; }
        public int? JobPipelineId { get; set; }
        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; }
    }

    public class JobPostLookupsDto
    {
        [JsonProperty("locations")]
        public List<LookupItemDto> Locations { get; set; }
        [JsonProperty("departments")]
        public List<LookupItemDto> Departments { get; set; }
        [JsonProperty("designations")]
        public List<LookupItemDto> Designations { get; set; }
        [JsonProperty("employmentTypes")]
        public List<LookupItemDto> EmploymentTypes { get; set; }
    }

    public class JobsDashboardCardDto
    {
        [JsonProperty("id")]
        public string Id { get; set; }
        [JsonProperty("department")]
        public string Department { get; set; }
        [JsonProperty("jobTitle")]
        public string JobTitle { get; set; }
        [JsonProperty("totalCandidates")]
        public int TotalCandidates { get; set; }
        [JsonProperty("newCandidates")]
        public int NewCandidates { get; set; }
        [JsonProperty("location")]
        public string Location { get; set; }
        [JsonProperty("jobType")]
        public string JobType { get; set; }
        [JsonProperty("status")]
        public string Status { get; set; }
    }

    public class CareerSiteJobDto
    {
        [JsonProperty("id")]
        public string Id { get; set; }
        [JsonProperty("position")]
        public string Position { get; set; }
        [JsonProperty("department")]
        public string Department { get; set; }
        [JsonProperty("location")]
        public string Location { get; set; }
        [JsonProperty("type")]
        public string Type { get; set; }
        [JsonProperty("salaryRange")]
        public string SalaryRange { get; set; }
    }

    public class CareerSiteResponse
    {
        [JsonProperty("jobs")]
        public List<CareerSiteJobDto> Jobs { get; set; }
        [JsonProperty("filterLookups")]
        public CareerSiteFilterLookups FilterLookups { get; set; }
        [JsonProperty("companyDetails")]
        public CareerSiteCompanyDetails CompanyDetails { get; set; }
        [JsonProperty("totalRecords")]
        public int TotalRecords { get; set; }
    }

    public class CareerSiteFilterLookups
    {
        [JsonProperty("departments")]
        public List<LookupItemDto> Departments { get; set; }
        [JsonProperty("locations")]
        public List<LookupItemDto> Locations { get; set; }
    }

    public class CareerSiteCompanyDetails
    {
        [JsonProperty("email")]
        public string Email { get; set; }
        [JsonProperty("website")]
        public string Website { get; set; }
        [JsonProperty("headline")]
        public string Headline { get; set; }
        [JsonProperty("activeHeaderLayoutId")]
        public int ActiveHeaderLayoutId { get; set; }
        [JsonProperty("activeLayoutStyleId")]
        public int ActiveLayoutStyleId { get; set; }
    }

    public class HiringTeamRequest
    {
        [JsonProperty("jobId")]
        public long JobId { get; set; }
        [JsonProperty("employeeIds")]
        public List<long> EmployeeIds { get; set; }
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
    }

    public class HiringTeamResponse
    {
        [JsonProperty("jobId")]
        public long JobId { get; set; }
        [JsonProperty("employeeIds")]
        public List<long> EmployeeIds { get; set; }
        [JsonProperty("teamMembers")]
        public List<HiringTeamMemberDto> TeamMembers { get; set; }
    }

    public class HiringTeamMemberDto
    {
        [JsonProperty("employeeId")]
        [JsonPropertyName("employeeId")]
        public long EmployeeId { get; set; }
        [JsonProperty("id")]
        [JsonPropertyName("id")]
        public string Guid { get; set; }
        [JsonProperty("name")]
        [JsonPropertyName("name")]
        public string Name { get; set; }
        [JsonProperty("designation")]
        [JsonPropertyName("designation")]
        public string Designation { get; set; }
        [JsonProperty("department")]
        [JsonPropertyName("department")]
        public string Department { get; set; }
        [JsonProperty("contactInfo")]
        [JsonPropertyName("contactInfo")]
        public string ContactInfo { get; set; }
        [JsonProperty("profileImage")]
        [JsonPropertyName("profileImage")]
        public string ProfileImage { get; set; }
    }

    public class HiringTeamDetailDto
    {
        [JsonProperty("employeeId")]
        [JsonPropertyName("employeeId")]
        public long EmployeeId { get; set; }
        [JsonProperty("employeeName")]
        [JsonPropertyName("employeeName")]
        public string EmployeeName { get; set; }
        [JsonProperty("designation")]
        [JsonPropertyName("designation")]
        public string Designation { get; set; }
        [JsonProperty("email")]
        [JsonPropertyName("email")]
        public string Email { get; set; }
        [JsonProperty("mobileNo")]
        [JsonPropertyName("mobileNo")]
        public string MobileNo { get; set; }
        [JsonProperty("role")]
        [JsonPropertyName("role")]
        public string Role { get; set; }
    }

    public class JobDetailResponse
    {
        [JsonProperty("headerInfo")]
        [JsonPropertyName("headerInfo")]
        public JobHeaderInfo HeaderInfo { get; set; }
        [JsonProperty("candidates")]
        [JsonPropertyName("candidates")]
        public List<CandidateStageGroup> Candidates { get; set; }
        [JsonProperty("jobDetails")]
        [JsonPropertyName("jobDetails")]
        public JobFullDetails JobDetails { get; set; }
        [JsonProperty("timelineNotes")]
        [JsonPropertyName("timelineNotes")]
        public TimelineNotesData TimelineNotes { get; set; }
        [JsonProperty("hiringTeam")]
        [JsonPropertyName("hiringTeam")]
        public List<HiringTeamMemberDto> HiringTeam { get; set; }
        [JsonProperty("settingsScorecard")]
        [JsonPropertyName("settingsScorecard")]
        public ScorecardSettings SettingsScorecard { get; set; }
    }

    public class JobHeaderInfo
    {
        [JsonProperty("title")]
        [JsonPropertyName("title")]
        public string Title { get; set; }
        [JsonProperty("location")]
        [JsonPropertyName("location")]
        public string Location { get; set; }
        [JsonProperty("status")]
        [JsonPropertyName("status")]
        public string Status { get; set; }
        [JsonProperty("category")]
        [JsonPropertyName("category")]
        public string Category { get; set; }
    }

    public class CandidateStageGroup
    {
        [JsonProperty("stageName")]
        [JsonPropertyName("stageName")]
        public string StageName { get; set; }
        [JsonProperty("candidates")]
        [JsonPropertyName("candidates")]
        public List<CandidateSummaryDto> Candidates { get; set; }
    }

    public class CandidateSummaryDto
    {
        [JsonProperty("id")]
        [JsonPropertyName("id")]
        public string Id { get; set; }
        [JsonProperty("name")]
        [JsonPropertyName("name")]
        public string Name { get; set; }
        [JsonProperty("starRating")]
        [JsonPropertyName("starRating")]
        public int StarRating { get; set; }
        [JsonProperty("applicationDate")]
        [JsonPropertyName("applicationDate")]
        public DateTime ApplicationDate { get; set; }
        [JsonProperty("currentStage")]
        [JsonPropertyName("currentStage")]
        public string CurrentStage { get; set; }
    }

    public class JobPipelineCandidateDto
    {
        [JsonProperty("candidateId")]
        [JsonPropertyName("candidateId")]
        public long CandidateId { get; set; }
        [JsonProperty("firstName")]
        [JsonPropertyName("firstName")]
        public string FirstName { get; set; }
        [JsonProperty("lastName")]
        [JsonPropertyName("lastName")]
        public string LastName { get; set; }
        [JsonProperty("email")]
        [JsonPropertyName("email")]
        public string Email { get; set; }
        [JsonProperty("stageName")]
        [JsonPropertyName("stageName")]
        public string StageName { get; set; }
        [JsonProperty("rating")]
        [JsonPropertyName("rating")]
        public int Rating { get; set; }
        [JsonProperty("createdDate")]
        [JsonPropertyName("createdDate")]
        public string CreatedDate { get; set; }
    }

    public class JobFullDetails
    {
        [JsonProperty("description")]
        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonProperty("departmentId")]
        [JsonPropertyName("departmentId")]
        public long? DepartmentId { get; set; }
        [JsonProperty("locationId")]
        [JsonPropertyName("locationId")]
        public long? LocationId { get; set; }
        [JsonProperty("employmentType")]
        [JsonPropertyName("employmentType")]
        public string EmploymentType { get; set; }
        [JsonProperty("salaryRange")]
        [JsonPropertyName("salaryRange")]
        public string SalaryRange { get; set; }
    }

    public class UnifiedTimelineDto
    {
        [JsonProperty("type")]
        [JsonPropertyName("type")]
        public string Type { get; set; }
        [JsonProperty("title")]
        [JsonPropertyName("title")]
        public string Title { get; set; }
        [JsonProperty("content")]
        [JsonPropertyName("content")]
        public string Content { get; set; }
        [JsonProperty("createdDate")]
        [JsonPropertyName("createdDate")]
        public string CreatedDate { get; set; }
        [JsonProperty("userName")]
        [JsonPropertyName("userName")]
        public string UserName { get; set; }
    }

    public class TimelineNotesData
    {
        [JsonProperty("activityLog")]
        [JsonPropertyName("activityLog")]
        public List<ActivityLogDto> ActivityLog { get; set; }
        [JsonProperty("notes")]
        [JsonPropertyName("notes")]
        public List<NoteDto> Notes { get; set; }
    }

    public class ActivityLogDto
    {
        [JsonProperty("iconType")]
        [JsonPropertyName("iconType")]
        public string IconType { get; set; }
        [JsonProperty("color")]
        [JsonPropertyName("color")]
        public string Color { get; set; }
        [JsonProperty("title")]
        [JsonPropertyName("title")]
        public string Title { get; set; }
        [JsonProperty("description")]
        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonProperty("createdDate")]
        [JsonPropertyName("createdDate")]
        public string CreatedDate { get; set; }
        [JsonProperty("userName")]
        [JsonPropertyName("userName")]
        public string UserName { get; set; }
    }

    public class NoteDto
    {
        [JsonProperty("noteId")]
        [JsonPropertyName("noteId")]
        public long NoteId { get; set; }
        [JsonProperty("noteText")]
        [JsonPropertyName("noteText")]
        public string NoteText { get; set; }
        [JsonProperty("userName")]
        [JsonPropertyName("userName")]
        public string UserName { get; set; }
        [JsonProperty("createdDate")]
        [JsonPropertyName("createdDate")]
        public string CreatedDate { get; set; }
    }

    public class JobNoteRequest
    {
        [JsonProperty("jobId")]
        public long JobId { get; set; }
        [JsonProperty("noteText")]
        public string NoteText { get; set; }
    }

    public class ScorecardSettings
    {
        public List<EvaluationCriteriaCategory> Categories { get; set; }
    }

    public class EvaluationCriteriaCategory
    {
        public string CategoryName { get; set; }
        public decimal Weight { get; set; }
        public List<CriteriaItem> Criteria { get; set; }
    }

    public class CriteriaItem
    {
        public string Name { get; set; }
        public decimal Weight { get; set; }
    }

    public class JobBoostPackageDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public decimal Price { get; set; }
        public string Description { get; set; }
        public int Limit { get; set; }
    }

    public class SaveScreeningQuestionsRequest { public long JobId { get; set; } public List<string> Questions { get; set; } }

    public class JobPipelineResponseDto
    {
        [JsonProperty("jobId")]
        public long JobId { get; set; }
        [JsonProperty("selectedPipelineId")]
        public long SelectedPipelineId { get; set; }
        [JsonProperty("selectedPipelineName")]
        public string SelectedPipelineName { get; set; }
        [JsonProperty("pipelines")]
        public List<JobPipelineDto> Pipelines { get; set; }
    }

    public class JobPipelineDto
    {
        [JsonProperty("pipelineId")]
        public long PipelineId { get; set; }
        [JsonProperty("pipelineName")]
        public string PipelineName { get; set; }
        [JsonProperty("isDefault")]
        public bool IsDefault { get; set; }
        [JsonProperty("stages")]
        public List<JobPipelineStageDto> Stages { get; set; }
    }

    public class JobPipelineStageDto
    {
        [JsonProperty("stageId")]
        public long StageId { get; set; }
        [JsonProperty("stageName")]
        public string StageName { get; set; }
        [JsonProperty("colorCode")]
        public string ColorCode { get; set; }
        [JsonProperty("candidateCount")]
        public int CandidateCount { get; set; }
        [JsonProperty("candidates")]
        public List<JobPipelineStageCandidateDto> Candidates { get; set; }
    }

    public class JobPipelineStageCandidateDto
    {
        [JsonProperty("candidateId")]
        public long CandidateId { get; set; }
        [JsonProperty("firstName")]
        public string FirstName { get; set; }
        [JsonProperty("lastName")]
        public string LastName { get; set; }
        [JsonProperty("email")]
        public string Email { get; set; }
        [JsonProperty("rating")]
        public int Rating { get; set; }
        [JsonProperty("appliedDate")]
        public DateTime? AppliedDate { get; set; }
    }
}
