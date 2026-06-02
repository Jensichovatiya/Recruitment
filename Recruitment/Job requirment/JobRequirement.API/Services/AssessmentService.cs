using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using Newtonsoft.Json;

namespace JobRequirement.API.Services
{
    public class AssessmentService : IAssessmentService
    {
        private readonly GeneralFunctions _gf;

        public AssessmentService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<List<AssessmentDto>>> GetAllAssessmentsAsync(int pageNumber, int pageSize, string status = null)
        {
            try
            {
                string query = $"EXEC USP_GetAllAssessments @PageNumber={pageNumber}, @PageSize={pageSize}, @StatusFilter={(status != null ? $"'{status}'" : "NULL")}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<List<AssessmentDto>> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                
                int totalRecords = 0;
                if (ds.Tables.Count > 2 && ds.Tables[2].Rows.Count > 0)
                {
                    totalRecords = Convert.ToInt32(ds.Tables[2].Rows[0]["TotalRecords"]);
                }

                List<AssessmentDto> list = new List<AssessmentDto>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<AssessmentDto>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<AssessmentDto>> { 
                    Success = statusCode == 200, 
                    Message = message, 
                    Data = list, 
                    StatusCode = statusCode,
                    TotalRecords = totalRecords 
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<AssessmentDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<AssessmentDto>> GetAssessmentByGuidAsync(Guid guid)
        {
            try
            {
                string query = $"EXEC USP_GetAssessmentByGuid @Guid='{guid}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<AssessmentDto> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                AssessmentDto assessment = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    var list = DataRowToObject.CreateListFromTable<AssessmentDto>(ds.Tables[1]);
                    assessment = list.FirstOrDefault();

                    if (assessment != null && ds.Tables.Count > 2)
                    {
                        var questionsData = DataRowToObject.CreateListFromTable<QuestionRowData>(ds.Tables[2]);
                        foreach(var q in questionsData)
                        {
                            var dto = new AssessmentQuestionDto
                            {
                                QuestionId = q.QuestionId,
                                Guid = q.Guid,
                                AssessmentId = q.AssessmentId,
                                QuestionText = q.QuestionText,
                                QuestionType = q.QuestionType,
                                Points = q.Points,
                                OrderNo = q.OrderNo,
                                CorrectAnswer = q.CorrectAnswer
                            };

                            string optionsJson = q.OptionsJson;
                            if (!string.IsNullOrEmpty(optionsJson))
                            {
                                dto.Options = JsonConvert.DeserializeObject<List<QuestionOptionDto>>(optionsJson) ?? new List<QuestionOptionDto>();
                            }

                            assessment.Questions.Add(dto);
                        }
                    }
                }

                return new ApiResponseModel<AssessmentDto> { Success = statusCode == 200, Message = message, Data = assessment, StatusCode = statusCode };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AssessmentDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<AssessmentDto>> CreateOrUpdateAssessmentAsync(AssessmentDto request, long currentUserId)
        {
            try
            {
                // Pass currentUserId as createdBy in the JSON payload so the SP can use it
                var payload = new 
                {
                    guid = request.Guid,
                    title = request.Title,
                    description = request.Description,
                    durationMinutes = request.DurationMinutes,
                    passingScore = request.PassingScore,
                    status = request.Status,
                    sourceModule = request.SourceModule,
                    createdBy = currentUserId,
                    questions = request.Questions
                };

                string json = JsonConvert.SerializeObject(payload);
                string query = $"EXEC USP_AddEditAssessment @JsonData=N'{json.Replace("'", "''")}'";
                
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<AssessmentDto> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    var list = DataRowToObject.CreateListFromTable<AssessmentDto>(ds.Tables[1]);
                    var savedDto = list.FirstOrDefault();
                    if (savedDto != null)
                    {
                        request.AssessmentId = savedDto.AssessmentId;
                        request.Guid = savedDto.Guid;
                    }
                }

                return new ApiResponseModel<AssessmentDto> { Success = statusCode == 200, Message = message, Data = request, StatusCode = statusCode };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AssessmentDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteAssessmentAsync(Guid guid, long currentUserId)
        {
            try
            {
                string query = $"EXEC USP_DeleteAssessment @Guid='{guid}', @DeletedBy={currentUserId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                return new ApiResponseModel<bool> { Success = statusCode == 200, Message = message, Data = statusCode == 200, StatusCode = statusCode };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<AssessmentAttemptDto>> StartAttemptAsync(Guid assessmentGuid, long candidateId, long? jobId)
        {
            try
            {
                string jobIdParam = jobId.HasValue ? jobId.Value.ToString() : "NULL";
                string query = $"EXEC USP_StartAssessmentAttempt @AssessmentGuid='{assessmentGuid}', @CandidateId={candidateId}, @JobId={jobIdParam}";
                
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<AssessmentAttemptDto> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                AssessmentAttemptDto attempt = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    var r = ds.Tables[1].Rows[0];
                    attempt = new AssessmentAttemptDto
                    {
                        AttemptId = r["AttemptId"] != DBNull.Value ? Convert.ToInt64(r["AttemptId"]) : 0,
                        Guid = r["Guid"] != DBNull.Value ? Guid.Parse(r["Guid"].ToString()) : Guid.Empty,
                        AssessmentId = r["AssessmentId"] != DBNull.Value ? Convert.ToInt64(r["AssessmentId"]) : 0,
                        CandidateId = r["CandidateId"] != DBNull.Value ? Convert.ToInt64(r["CandidateId"]) : 0,
                        JobId = r["JobId"] != DBNull.Value ? (long?)Convert.ToInt64(r["JobId"]) : null,
                        Status = r["Status"]?.ToString(),
                        Score = r["Score"] != DBNull.Value ? (decimal?)Convert.ToDecimal(r["Score"]) : null,
                        StartedAt = r["StartedAt"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(r["StartedAt"]) : null,
                        CompletedAt = r["CompletedAt"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(r["CompletedAt"]) : null
                    };

                    string answersJson = r["AnswersJson"]?.ToString();
                    if (!string.IsNullOrEmpty(answersJson))
                    {
                        attempt.Answers = JsonConvert.DeserializeObject<List<AttemptAnswerDto>>(answersJson) ?? new List<AttemptAnswerDto>();
                    }
                }

                return new ApiResponseModel<AssessmentAttemptDto> { Success = statusCode == 200, Message = message, Data = attempt, StatusCode = statusCode };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AssessmentAttemptDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> SaveAttemptAnswersAsync(SubmitAssessmentRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request.Answers);
                string query = $"EXEC USP_SaveAssessmentAttemptAnswers @AttemptGuid='{request.AttemptGuid}', @AnswersJson=N'{json.Replace("'", "''")}'";
                
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                return new ApiResponseModel<bool> { Success = statusCode == 200, Message = message, Data = statusCode == 200, StatusCode = statusCode };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<AssessmentAttemptDto>> SubmitAttemptAsync(Guid attemptGuid)
        {
            try
            {
                // First get the attempt to grade it
                var attemptRes = await GetAttemptResultAsync(attemptGuid);
                if (!attemptRes.Success || attemptRes.Data == null)
                    return attemptRes;
                
                var attemptRow = attemptRes.Data;
                
                if (attemptRow.Status == "Completed" || attemptRow.Status == "Pending Evaluation")
                    return new ApiResponseModel<AssessmentAttemptDto> { Success = false, Message = "Already submitted", StatusCode = 400 };

                // I need the Assessment Guid from the attempt to fetch the questions
                // Wait, attemptRes.Data doesn't have AssessmentGuid, only AssessmentId.
                // Let's modify USP_GetAttemptResult to return AssessmentGuid, and read it from the dynamic object.
                // Wait, GetAttemptResultAsync parses DataRowToObject<AssessmentAttemptDto> which doesn't have AssessmentGuid.
                // Let's execute raw USP_GetAttemptResult to get the AssessmentGuid.
                string query = $"EXEC USP_GetAttemptResult @AttemptGuid='{attemptGuid}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);
                Guid assessmentGuid = Guid.Empty;
                if (ds != null && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    assessmentGuid = Guid.Parse(ds.Tables[1].Rows[0]["AssessmentGuid"].ToString());
                }

                if (assessmentGuid == Guid.Empty)
                    return new ApiResponseModel<AssessmentAttemptDto> { Success = false, Message = "Assessment not found", StatusCode = 404 };

                // Fetch assessment questions for grading
                var aRes = await GetAssessmentByGuidAsync(assessmentGuid);
                if (!aRes.Success || aRes.Data == null)
                    return new ApiResponseModel<AssessmentAttemptDto> { Success = false, Message = "Failed to load assessment", StatusCode = 500 };
                
                var questions = aRes.Data.Questions;
                var answers = attemptRow.Answers ?? new List<AttemptAnswerDto>();

                decimal totalScore = 0;
                bool requiresManualGrading = false;

                foreach(var q in questions)
                {
                    var answer = answers.FirstOrDefault(a => a.QuestionId == q.Guid);
                    if (answer == null) continue;

                    if (q.QuestionType == "MultipleChoice" || q.QuestionType == "Multiple Choice" || 
                        q.QuestionType == "TrueFalse" || q.QuestionType == "True/False")
                    {
                        if (q.CorrectAnswer != null && q.CorrectAnswer.Equals(answer.AnswerValue, StringComparison.OrdinalIgnoreCase))
                        {
                            totalScore += q.Points;
                        }
                    }
                    else if (q.QuestionType == "Rating")
                    {
                        if (decimal.TryParse(answer.AnswerValue, out decimal ratingVal))
                        {
                            totalScore += ratingVal; 
                        }
                    }
                    else if (q.QuestionType == "ShortAnswer" || q.QuestionType == "Short Answer")
                    {
                        // Check if an expected answer was provided
                        if (!string.IsNullOrWhiteSpace(q.CorrectAnswer) && q.CorrectAnswer.Equals(answer.AnswerValue, StringComparison.OrdinalIgnoreCase))
                        {
                            totalScore += q.Points;
                        }
                        else 
                        {
                            requiresManualGrading = true;
                        }
                    }
                }

                string newStatus = requiresManualGrading ? "Pending Evaluation" : "Completed";

                string upQuery = $"EXEC USP_UpdateAttemptScore @AttemptGuid='{attemptGuid}', @Status='{newStatus}', @Score={totalScore}";
                DataSet upDs = await _gf.GetDataSetFromQueryAsync(upQuery);

                return await GetAttemptResultAsync(attemptGuid);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AssessmentAttemptDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<AssessmentAttemptDto>> GetAttemptResultAsync(Guid attemptGuid)
        {
            try
            {
                string query = $"EXEC USP_GetAttemptResult @AttemptGuid='{attemptGuid}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<AssessmentAttemptDto> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                AssessmentAttemptDto attempt = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    var r = ds.Tables[1].Rows[0];
                    attempt = new AssessmentAttemptDto
                    {
                        AttemptId = r["AttemptId"] != DBNull.Value ? Convert.ToInt64(r["AttemptId"]) : 0,
                        Guid = r["Guid"] != DBNull.Value ? Guid.Parse(r["Guid"].ToString()) : Guid.Empty,
                        AssessmentId = r["AssessmentId"] != DBNull.Value ? Convert.ToInt64(r["AssessmentId"]) : 0,
                        CandidateId = r["CandidateId"] != DBNull.Value ? Convert.ToInt64(r["CandidateId"]) : 0,
                        JobId = r["JobId"] != DBNull.Value ? (long?)Convert.ToInt64(r["JobId"]) : null,
                        Status = r["Status"]?.ToString(),
                        Score = r["Score"] != DBNull.Value ? (decimal?)Convert.ToDecimal(r["Score"]) : null,
                        StartedAt = r["StartedAt"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(r["StartedAt"]) : null,
                        CompletedAt = r["CompletedAt"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(r["CompletedAt"]) : null
                    };

                    string answersJson = r["AnswersJson"]?.ToString();
                    if (!string.IsNullOrEmpty(answersJson))
                    {
                        attempt.Answers = JsonConvert.DeserializeObject<List<AttemptAnswerDto>>(answersJson) ?? new List<AttemptAnswerDto>();
                    }
                }

                return new ApiResponseModel<AssessmentAttemptDto> { Success = statusCode == 200, Message = message, Data = attempt, StatusCode = statusCode };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AssessmentAttemptDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<AssessmentAttemptDto>> GradeAttemptAsync(GradeAttemptRequest request)
        {
            try
            {
                var attemptRes = await GetAttemptResultAsync(request.AttemptGuid);
                if (!attemptRes.Success || attemptRes.Data == null)
                    return new ApiResponseModel<AssessmentAttemptDto> { Success = false, Message = "Attempt not found", StatusCode = 404 };

                var attempt = attemptRes.Data;
                decimal addScore = request.QuestionScores.Sum(q => q.Score);
                decimal newTotalScore = (attempt.Score ?? 0m) + addScore;

                string upQuery = $"EXEC USP_UpdateAttemptScore @AttemptGuid='{request.AttemptGuid}', @Status='Completed', @Score={newTotalScore}";
                await _gf.GetDataSetFromQueryAsync(upQuery);

                return await GetAttemptResultAsync(request.AttemptGuid);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AssessmentAttemptDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<AssessmentAttemptDto>>> GetAttemptsByCandidateIdAsync(long candidateId)
        {
            try
            {
                string query = $"EXEC USP_GetAttemptsByCandidateId @CandidateId={candidateId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);
                
                var list = new List<AssessmentAttemptDto>();
                if (ds != null && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    foreach (System.Data.DataRow r in ds.Tables[1].Rows)
                    {
                        var attempt = new AssessmentAttemptDto
                        {
                            AttemptId = r["AttemptId"] != DBNull.Value ? Convert.ToInt64(r["AttemptId"]) : 0,
                            Guid = r["Guid"] != DBNull.Value ? Guid.Parse(r["Guid"].ToString()) : Guid.Empty,
                            AssessmentId = r["AssessmentId"] != DBNull.Value ? Convert.ToInt64(r["AssessmentId"]) : 0,
                            CandidateId = r["CandidateId"] != DBNull.Value ? Convert.ToInt64(r["CandidateId"]) : 0,
                            JobId = r["JobId"] != DBNull.Value ? (long?)Convert.ToInt64(r["JobId"]) : null,
                            Status = r["Status"]?.ToString(),
                            Score = r["Score"] != DBNull.Value ? (decimal?)Convert.ToDecimal(r["Score"]) : null,
                            StartedAt = r["StartedAt"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(r["StartedAt"]) : null,
                            CompletedAt = r["CompletedAt"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(r["CompletedAt"]) : null
                        };
                        string answersJson = r["AnswersJson"]?.ToString();
                        if (!string.IsNullOrEmpty(answersJson))
                        {
                            attempt.Answers = JsonConvert.DeserializeObject<List<AttemptAnswerDto>>(answersJson) ?? new List<AttemptAnswerDto>();
                        }
                        list.Add(attempt);
                    }
                }
                
                return new ApiResponseModel<List<AssessmentAttemptDto>> { Success = true, Message = "Success", Data = list, StatusCode = 200 };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<AssessmentAttemptDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        private class QuestionRowData
        {
            public long QuestionId { get; set; }
            public Guid Guid { get; set; }
            public long AssessmentId { get; set; }
            public string QuestionText { get; set; }
            public string QuestionType { get; set; }
            public string OptionsJson { get; set; }
            public decimal Points { get; set; }
            public int OrderNo { get; set; }
            public string CorrectAnswer { get; set; }
        }
    }
}
