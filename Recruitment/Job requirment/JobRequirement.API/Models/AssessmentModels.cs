using System;
using System.Collections.Generic;
using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    // ----------------------------------------------------
    // DTOs for API Requests and Responses
    // ----------------------------------------------------

    public class AssessmentDto
    {
        [JsonProperty("assessmentId")]
        public long AssessmentId { get; set; }

        [JsonProperty("guid")]
        public Guid? Guid { get; set; }

        [JsonProperty("title")]
        public string Title { get; set; }

        [JsonProperty("description")]
        public string Description { get; set; }

        [JsonProperty("durationMinutes")]
        public int DurationMinutes { get; set; }

        [JsonProperty("passingScore")]
        public decimal PassingScore { get; set; }

        [JsonProperty("status")]
        public string Status { get; set; }

        [JsonProperty("sourceModule")]
        public string SourceModule { get; set; }

        [JsonProperty("questions")]
        public List<AssessmentQuestionDto> Questions { get; set; } = new List<AssessmentQuestionDto>();

        [JsonProperty("questionsCount")]
        public int QuestionsCount { get; set; }

        [JsonProperty("maxScore")]
        public decimal MaxScore { get; set; }
    }

    public class AssessmentQuestionDto
    {
        [JsonProperty("questionId")]
        public long QuestionId { get; set; }

        [JsonProperty("guid")]
        public Guid? Guid { get; set; }

        [JsonProperty("assessmentId")]
        public long AssessmentId { get; set; }

        [JsonProperty("questionText")]
        public string QuestionText { get; set; }

        [JsonProperty("questionType")]
        public string QuestionType { get; set; }

        [JsonProperty("options")]
        public List<QuestionOptionDto> Options { get; set; } = new List<QuestionOptionDto>();

        // We only send the correct answer in admin/recruiter endpoints, not to candidates!
        [JsonProperty("correctAnswer", NullValueHandling = NullValueHandling.Ignore)]
        public string CorrectAnswer { get; set; }

        [JsonProperty("points")]
        public decimal Points { get; set; }

        [JsonProperty("orderNo")]
        public int OrderNo { get; set; }
    }

    public class QuestionOptionDto
    {
        [JsonProperty("id")]
        public string Id { get; set; }

        [JsonProperty("text")]
        public string Text { get; set; }
    }

    public class AssessmentAttemptDto
    {
        [JsonProperty("attemptId")]
        public long AttemptId { get; set; }

        [JsonProperty("guid")]
        public Guid Guid { get; set; }

        [JsonProperty("assessmentId")]
        public long AssessmentId { get; set; }

        [JsonProperty("candidateId")]
        public long CandidateId { get; set; }

        [JsonProperty("jobId")]
        public long? JobId { get; set; }

        [JsonProperty("status")]
        public string Status { get; set; }

        [JsonProperty("score")]
        public decimal? Score { get; set; }

        [JsonProperty("answers")]
        public List<AttemptAnswerDto> Answers { get; set; } = new List<AttemptAnswerDto>();

        [JsonProperty("startedAt")]
        public DateTime? StartedAt { get; set; }

        [JsonProperty("completedAt")]
        public DateTime? CompletedAt { get; set; }
    }

    public class GradeQuestionRequest
    {
        [JsonProperty("questionId")]
        public Guid QuestionId { get; set; }

        [JsonProperty("score")]
        public decimal Score { get; set; }
    }

    public class GradeAttemptRequest
    {
        [JsonIgnore]
        public Guid AttemptGuid { get; set; }

        [JsonProperty("questionScores")]
        public List<GradeQuestionRequest> QuestionScores { get; set; } = new List<GradeQuestionRequest>();
    }

    public class AttemptAnswerDto
    {
        [JsonProperty("questionId")]
        public Guid QuestionId { get; set; }

        [JsonProperty("answerValue")]
        public string AnswerValue { get; set; } // Could be the selected option ID, plain text, or rating number
    }

    // ----------------------------------------------------
    // Requests
    // ----------------------------------------------------

    public class SubmitAssessmentRequest
    {
        [JsonProperty("attemptGuid")]
        public Guid AttemptGuid { get; set; }

        [JsonProperty("answers")]
        public List<AttemptAnswerDto> Answers { get; set; } = new List<AttemptAnswerDto>();
    }
}
