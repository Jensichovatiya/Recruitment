using Newtonsoft.Json;
using Newtonsoft.Json.Converters;
using System.Text.Json.Serialization;

namespace JobRequirement.API.Models
{
    public class StringBooleanConverter : Newtonsoft.Json.JsonConverter<bool?>
    {
        public override bool? ReadJson(JsonReader reader, Type objectType, bool? existingValue, bool hasExistingValue, JsonSerializer serializer)
        {
            if (reader.TokenType == JsonToken.Null)
                return null;
            
            if (reader.TokenType == JsonToken.Boolean)
                return (bool)reader.Value;
            
            if (reader.TokenType == JsonToken.String)
            {
                var str = reader.Value?.ToString();
                if (string.Equals(str, "true", StringComparison.OrdinalIgnoreCase) || str == "1")
                    return true;
                if (string.Equals(str, "false", StringComparison.OrdinalIgnoreCase) || str == "0")
                    return false;
            }
            
            return null;
        }

        public override void WriteJson(JsonWriter writer, bool? value, JsonSerializer serializer)
        {
            if (value.HasValue)
                writer.WriteValue(value.Value);
            else
                writer.WriteNull();
        }
    }

    public class ExperienceDto
    {
        [JsonProperty("experienceId")]
        public long ExperienceId { get; set; }
        [JsonProperty("jobTitle")]
        public string JobTitle { get; set; }
        [JsonProperty("company")]
        public string Company { get; set; }
        [JsonProperty("fromDate")]
        public DateTime? FromDate { get; set; }
        [JsonProperty("toDate")]
        public DateTime? ToDate { get; set; }
        [JsonProperty("isCurrent")]
        public bool? IsCurrent { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
    }

    public class EducationDto
    {
        [JsonProperty("educationId")]
        public long EducationId { get; set; }
        [JsonProperty("institutionName")]
        public string InstitutionName { get; set; }
        [JsonProperty("degree")]
        public string Degree { get; set; }
        [JsonProperty("fieldOfStudy")]
        public string FieldOfStudy { get; set; }
        [JsonProperty("startDate")]
        public DateTime? StartDate { get; set; }
        [JsonProperty("endDate")]
        public DateTime? EndDate { get; set; }
        [JsonProperty("isCurrentlyStudying")]
        public bool? IsCurrentlyStudying { get; set; }
        [JsonProperty("grade")]
        public string Grade { get; set; }
    }

    public class EvaluationHistoryDto
    {
        [JsonProperty("stageId")]
        public int StageId { get; set; }
        [JsonProperty("stageName")]
        public string StageName { get; set; }
        [JsonProperty("processedBy")]
        public string ProcessedBy { get; set; }
        [JsonProperty("feedback")]
        public string Feedback { get; set; }
        [JsonProperty("statusRating")]
        public int? StatusRating { get; set; }
        [JsonProperty("timestamp")]
        public DateTime? Timestamp { get; set; }
        [JsonProperty("notes")]
        public List<CandidateNoteDto> Notes { get; set; } = new List<CandidateNoteDto>();
    }

    public class CandidateNoteDto
    {
        [JsonProperty("noteId")]
        public long NoteId { get; set; }
        [JsonProperty("stageId")]
        public int StageId { get; set; }
        [JsonProperty("noteText")]
        public string NoteText { get; set; }
        [JsonProperty("createdBy")]
        public string CreatedBy { get; set; }
        [JsonProperty("createdDate")]
        public DateTime CreatedDate { get; set; }
    }

    public class InterviewRoundDto
    {
        [JsonProperty("interviewerName")]
        public string InterviewerName { get; set; }
        [JsonProperty("interviewSchedule")]
        public string InterviewSchedule { get; set; }
        [JsonProperty("location")]
        public string Location { get; set; }
        [JsonProperty("isFeedbackSubmitted")]
        public bool? IsFeedbackSubmitted { get; set; }
    }

    public class CandidateRequest
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        [JsonProperty("candidateId")]
        public long CandidateId { get; set; }
        [JsonProperty("firstName")]
        public string FirstName { get; set; }
        [JsonProperty("lastName")]
        public string LastName { get; set; }
        [JsonProperty("email")]
        public string Email { get; set; }
        [JsonProperty("phone")]
        public string Phone { get; set; }
        [JsonProperty("gender")]
        public string Gender { get; set; }
        [JsonProperty("genderId")]
        public int? GenderId { get; set; }
        [JsonProperty("dateOfBirth")]
        public DateTime? DateOfBirth { get; set; }
        [JsonProperty("address")]
        public string Address { get; set; }
        [JsonProperty("city")]
        public string City { get; set; }
        [JsonProperty("state")]
        public string State { get; set; }
        [JsonProperty("zipCode")]
        public string ZipCode { get; set; }
        [JsonProperty("country")]
        public string Country { get; set; }
        [JsonProperty("expectedSalary")]
        public decimal? ExpectedSalary { get; set; }
        [JsonProperty("currentSalary")]
        public decimal? CurrentSalary { get; set; }
        [JsonProperty("noticePeriod")]
        public object? NoticePeriod { get; set; }
        [JsonProperty("noticePeriodId")]
        public int? NoticePeriodId { get; set; }
        [JsonProperty("totalExperience")]
        public object? TotalExperience { get; set; }
        [JsonProperty("linkedIn")]
        public string LinkedIn { get; set; }
        [JsonProperty("portfolioUrl")]
        public string PortfolioUrl { get; set; }
        [JsonProperty("resumeUrl")]
        public string ResumeUrl { get; set; }
        [JsonProperty("profileImage")]
        [JsonPropertyName("profileImage")]
        public string ProfileImage { get; set; }
        [JsonProperty("notes")]
        public string Notes { get; set; }
        [JsonProperty("jobId")]
        public long? JobId { get; set; }
        [JsonProperty("appliedJobId")]
        public long? AppliedJobId { get; set; }
        [JsonProperty("referredBy")]
        public string ReferredBy { get; set; }
        [JsonProperty("agencyName")]
        public string AgencyName { get; set; }
        [JsonProperty("skills")]
        public string Skills { get; set; }
        [JsonProperty("tags")]
        public string Tags { get; set; }
        [JsonProperty("experience")]
        public List<ExperienceDto> Experience { get; set; }
        [JsonProperty("education")]
        public List<EducationDto> Education { get; set; }
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
        [JsonProperty("sourceId")]
        public int? SourceId { get; set; }
        [JsonProperty("updatedBy")]
        public string UpdatedBy { get; set; }
        [JsonProperty("updatedFrom")]
        public string UpdatedFrom { get; set; }
        [JsonProperty("showFilters")]
        [Newtonsoft.Json.JsonConverter(typeof(StringBooleanConverter))]
        public bool? ShowFilters { get; set; }
    }

    public class CandidateResponse
    {
        [JsonProperty("id")]
        [JsonPropertyName("id")]
        public string Guid { get; set; }
        public long CandidateId { get; set; }
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public string Gender { get; set; }
        [JsonProperty("genderId")]
        public int? GenderId { get; set; }
        public DateTime? DateOfBirth { get; set; }
        public string Address { get; set; }
        public string City { get; set; }
        public string State { get; set; }
        public string ZipCode { get; set; }
        public string Country { get; set; }
        public decimal? ExpectedSalary { get; set; }
        public decimal? CurrentSalary { get; set; }
        public int? NoticePeriod { get; set; }
        [JsonProperty("noticePeriodId")]
        public int? NoticePeriodId { get; set; }
        public int? TotalExperienceYears { get; set; }
        public string LinkedIn { get; set; }
        public string PortfolioUrl { get; set; }
        public string ResumeUrl { get; set; }
        [JsonProperty("profileImage")]
        [JsonPropertyName("profileImage")]
        public string ProfileImage { get; set; }
        public string Notes { get; set; }
        public long? JobId { get; set; }
        [JsonProperty("appliedJobId")]
        public long? AppliedJobId { get; set; }
        public string ReferredBy { get; set; }
        [JsonProperty("sourceId")]
        public int? SourceId { get; set; }
        public string AgencyName { get; set; }
        public string SkillsString { get; set; }
        public string Tags { get; set; }
        public List<ExperienceDto> Experience { get; set; }
        public List<EducationDto> EducationList { get; set; }
        public bool? IsDeleted { get; set; }
        public string CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public string CreatedFrom { get; set; }
        public string UpdatedFrom { get; set; }
        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; }

       
        [JsonProperty("fullName")]
        public string FullName { get; set; }
        [JsonProperty("source")]
        public string Source { get; set; }
        [JsonProperty("currentJobTitle")]
        public string CurrentJobTitle { get; set; }
        [JsonProperty("highestQualification")]
        public string HighestQualification { get; set; }
        [JsonProperty("initials")]
        public string Initials { get; set; }
        [JsonProperty("phoneNumber")]
        public string PhoneNumber { get; set; }
        [JsonProperty("linkedInUrl")]
        public string LinkedInUrl { get; set; }
        [JsonProperty("rating")]
        [JsonPropertyName("rating")]
        public int? Rating { get; set; }
        [JsonProperty("skills")]
        [JsonPropertyName("skills")]
        public List<string> Skills { get; set; }
        [JsonProperty("totalExperience")]
        [JsonPropertyName("totalExperience")]
        public string TotalExperience { get; set; }
        [JsonProperty("education")]
        public string Education { get; set; }
        [JsonProperty("aboutInfo")]
        public string AboutInfo { get; set; }
        [JsonProperty("evaluationHistory")]
        public List<EvaluationHistoryDto> EvaluationHistory { get; set; }
        [JsonProperty("interviewRounds")]
        public List<InterviewRoundDto> InterviewRounds { get; set; }
        [JsonProperty("currentStage")]
        public string CurrentStage { get; set; }
        [JsonProperty("headInitials")]
        public string HeadInitials { get; set; }
        [JsonProperty("locationName")]
        public string LocationName { get; set; }
        [JsonProperty("stageId")]
        public long StageId { get; set; }
        [JsonProperty("appliedFor")]
        public string AppliedFor { get; set; }
        [JsonProperty("daysInStage")]
        public int DaysInStage { get; set; }
        [JsonProperty("pipelineId")]
        public long PipelineId { get; set; }
    }

    public class CandidateLookupsDto
    {
        [JsonProperty("genders")]
        public List<LookupItemDto> Genders { get; set; }
        [JsonProperty("sources")]
        public List<LookupItemDto> Sources { get; set; }
        [JsonProperty("noticePeriods")]
        public List<LookupItemDto> NoticePeriods { get; set; }
        [JsonProperty("jobs")]
        public List<LookupItemDto> Jobs { get; set; }
    }

    public class PipelineHistoryDto
    {
        [JsonProperty("stageName")]
        public string StageName { get; set; }
        [JsonProperty("performedBy")]
        public string PerformedBy { get; set; }
        [JsonProperty("rating")]
        public int? Rating { get; set; }
        [JsonProperty("comments")]
        public string Comments { get; set; }
        [JsonProperty("timestamp")]
        public DateTime? Timestamp { get; set; }
    }

    public class InterviewDetailDto
    {
        [JsonProperty("interviewerName")]
        public string InterviewerName { get; set; }
        [JsonProperty("interviewDate")]
        public string InterviewDate { get; set; }
        [JsonProperty("timeSlot")]
        public string TimeSlot { get; set; }
        [JsonProperty("location")]
        public string Location { get; set; }
    }

    public class CandidatesDashboardDto
    {
        [JsonProperty("id")]
        public string Id { get; set; }
        [JsonProperty("firstName")]
        public string FirstName { get; set; }
        [JsonProperty("lastName")]
        public string LastName { get; set; }
        [JsonProperty("email")]
        public string Email { get; set; }
        [JsonProperty("phone")]
        public string Phone { get; set; }
        [JsonProperty("linkedInUrl")]
        public string LinkedInUrl { get; set; }
        [JsonProperty("currentStage")]
        public string CurrentStage { get; set; }
        [JsonProperty("rating")]
        public int Rating { get; set; }
        [JsonProperty("skills")]
        public List<string> Skills { get; set; }
        [JsonProperty("pipelineHistory")]
        public List<PipelineHistoryDto> PipelineHistory { get; set; }
        [JsonProperty("interviews")]
        public List<InterviewDetailDto> Interviews { get; set; }
        [JsonProperty("resumeUrl")]
        public string ResumeUrl { get; set; }
        [JsonProperty("appliedDate")]
        public string AppliedDate { get; set; }
        [JsonProperty("initials")]
        public string Initials { get; set; }
        [JsonProperty("headInitials")]
        public string HeadInitials { get; set; }
        [JsonProperty("locationName")]
        public string LocationName { get; set; }
        [JsonProperty("aboutInfo")]
        public string AboutInfo { get; set; }
        [JsonProperty("totalExperience")]
        public string TotalExperience { get; set; }
        [JsonProperty("expectedSalary")]
        public decimal? ExpectedSalary { get; set; }
        [JsonProperty("currentSalary")]
        public decimal? CurrentSalary { get; set; }
        [JsonProperty("source")]
        public string Source { get; set; }
        [JsonProperty("appliedJobId")]
        public long? AppliedJobId { get; set; }
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class MoveStageRequest
    {
        [JsonProperty("candidateId")]
        public long CandidateId { get; set; }
        [JsonProperty("stageId")]
        public int StageId { get; set; }
        [JsonProperty("rating")]
        public int Rating { get; set; }
        [JsonProperty("notes")]
        public string Notes { get; set; }
        [JsonProperty("processedBy")]
        public string ProcessedBy { get; set; }
    }

    public class AddNoteRequest
    {
        [JsonProperty("candidateId")]
        public long CandidateId { get; set; }
        [JsonProperty("stageId")]
        public int StageId { get; set; }
        [JsonProperty("noteText")]
        public string NoteText { get; set; }
        [JsonProperty("createdBy")]
        public string CreatedBy { get; set; }
    }

}
