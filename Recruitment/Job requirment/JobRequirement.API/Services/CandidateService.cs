 using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using Dapper;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using Microsoft.AspNetCore.Http;

namespace JobRequirement.API.Services
{
    public class CandidateService : ICandidateService
    {
        private readonly GeneralFunctions _gf;
        private readonly IAssessmentService _assessmentService;

        public CandidateService(GeneralFunctions gf, IAssessmentService assessmentService)
        {
            _gf = gf;
            _assessmentService = assessmentService;
        }
        #region Candidates

        public async Task<ApiResponseModel<List<CandidateResponse>>> GetAllCandidates()
        {
            try
            {
                string query = "EXEC USP_GetAllCandidates";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<CandidateResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int totalRecords = row.Table.Columns.Contains("TotalRecords") && row["TotalRecords"] != DBNull.Value ? Convert.ToInt32(row["TotalRecords"]) : 0;

                List<CandidateResponse> list = new List<CandidateResponse>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<CandidateResponse>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<CandidateResponse>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list,
                    TotalRecords = totalRecords
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CandidateResponse>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<CandidateResponse>> GetCandidateById(string id)
        {
            try
            {
                string query = $"EXEC USP_GetCandidateById @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<CandidateResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                if (statusCode != 200)
                {
                    return new ApiResponseModel<CandidateResponse>
                    {
                        Success = false,
                        Message = message,
                        StatusCode = statusCode,
                        Data = null
                    };
                }

                CandidateResponse details = new CandidateResponse();

                // Table 1: Basic Information + Professional Details
                if (ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    var row_data = ds.Tables[1].Rows[0];
                    DataRowToObject.SetItemFromRow(details, row_data);
                    
                    // Manual mapping for Rating and Experience if needed
                    if (row_data.Table.Columns.Contains("Rating"))
                        details.Rating = row_data["Rating"] != DBNull.Value ? Convert.ToInt32(row_data["Rating"]) : 0;
                    
                    if (row_data.Table.Columns.Contains("TotalExperience"))
                        details.TotalExperience = row_data["TotalExperience"]?.ToString() ?? "0";

                    // Fallback for names if FullName is provided instead of FirstName/LastName
                    if (string.IsNullOrEmpty(details.FirstName) && !string.IsNullOrEmpty(details.FullName))
                    {
                        var names = details.FullName.Split(' ');
                        details.FirstName = names[0];
                        if (names.Length > 1) details.LastName = string.Join(" ", names.Skip(1));
                    }
                }

                // Table 2: About Info
                if (ds.Tables.Count > 2 && ds.Tables[2].Rows.Count > 0)
                {
                    details.AboutInfo = ds.Tables[2].Rows[0]["aboutInfo"]?.ToString();
                }

                // Table 3: Skill Set
                if (ds.Tables.Count > 3)
                {
                    details.Skills = ds.Tables[3].AsEnumerable().Select(r => r["skill"]?.ToString() ?? "").Where(s => !string.IsNullOrEmpty(s)).ToList();
                }

                // Table 4: Hiring Pipeline History
                if (ds.Tables.Count > 4)
                {
                    details.EvaluationHistory = DataRowToObject.CreateListFromTable<EvaluationHistoryDto>(ds.Tables[4]);
                }

                // Table 5: Interviews
                if (ds.Tables.Count > 5)
                {
                    details.InterviewRounds = DataRowToObject.CreateListFromTable<InterviewRoundDto>(ds.Tables[5]);
                }

                // Table 6: Experience Details
                if (ds.Tables.Count > 6)
                {
                    details.Experience = DataRowToObject.CreateListFromTable<ExperienceDto>(ds.Tables[6]);
                }

                // Table 7: Education Details
                if (ds.Tables.Count > 7)
                {
                    details.EducationList = DataRowToObject.CreateListFromTable<EducationDto>(ds.Tables[7]);
                }

                // Table 8: Stage Notes (New)
                if (ds.Tables.Count > 8 && details.EvaluationHistory != null)
                {
                    var allNotes = DataRowToObject.CreateListFromTable<CandidateNoteDto>(ds.Tables[8]);
                    // Map notes to their respective stages
                    foreach (var stage in details.EvaluationHistory)
                    {
                        stage.Notes = allNotes.Where(n => n.StageId == stage.StageId).ToList();
                    }
                }

                return new ApiResponseModel<CandidateResponse>
                {
                    Success = true,
                    Message = message,
                    StatusCode = 200,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CandidateResponse> { Success = false, Message = "Error: " + ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<CandidateResponse>> AddEditCandidate(CandidateRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditCandidate @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<CandidateResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                CandidateResponse data = null;
                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1)
                {
                    var details = DataRowToObject.CreateListFromTable<CandidateResponse>(ds.Tables[1]);
                    data = details.FirstOrDefault();
                }

                return new ApiResponseModel<CandidateResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CandidateResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteCandidate(string id)
        {
            try
            {
                string query = $"EXEC USP_DeleteCandidate @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", Data = false, StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                return new ApiResponseModel<bool>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = statusCode == 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<CandidateLookupsDto>> GetCandidateLookups()
        {
            try
            {
                string query = "EXEC usp_GetCandidateLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<CandidateLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                CandidateLookupsDto lookups = new CandidateLookupsDto();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    lookups.Genders = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]);
                    lookups.Sources = ds.Tables.Count > 2 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]) : new List<LookupItemDto>();
                    lookups.NoticePeriods = ds.Tables.Count > 3 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]) : new List<LookupItemDto>();
                    lookups.Jobs = ds.Tables.Count > 4 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[4]) : new List<LookupItemDto>();
                }

                return new ApiResponseModel<CandidateLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CandidateLookupsDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<CandidatesDashboardDto>>> GetCandidatesDashboard(string search)
        {
            try
            {
                string query = $"EXEC USP_GetCandidatesDashboard @Search=N'{(search ?? "").Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<CandidatesDashboardDto>> { Success = true, Message = "No data found", Data = new List<CandidatesDashboardDto>(), StatusCode = 200 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int totalRecords = row.Table.Columns.Contains("TotalRecords") && row["TotalRecords"] != DBNull.Value ? Convert.ToInt32(row["TotalRecords"]) : 0;

                List<CandidatesDashboardDto> list = new List<CandidatesDashboardDto>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<CandidatesDashboardDto>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<CandidatesDashboardDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list,
                    TotalRecords = totalRecords
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CandidatesDashboardDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> MoveCandidateStage(MoveStageRequest request)
        {
            try
            {
                string query = $"EXEC USP_MoveCandidateStage @CandidateId={request.CandidateId}, @ApplicationId={request.ApplicationId}, @StageId={request.StageId}, @Rating={request.Rating}, @Notes=N'{(request.Notes ?? "").Replace("'", "''")}', @ProcessedBy=N'{(request.ProcessedBy ?? "Admin").Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", Data = false, StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                // Automation: Auto-assign quiz if the stage requires it
                if (statusCode == 200)
                {
                    try
                    {
                        string checkQuizQuery = $"EXEC USP_GetStageQuizRequirements @StageId={request.StageId}";
                        DataSet quizDs = await _gf.GetDataSetFromQueryAsync(checkQuizQuery);
                        if (quizDs != null && quizDs.Tables.Count > 0 && quizDs.Tables[0].Rows.Count > 0)
                        {
                            var qRow = quizDs.Tables[0].Rows[0];
                            bool requireQuiz = qRow["RequireQuiz"] != DBNull.Value && Convert.ToBoolean(qRow["RequireQuiz"]);
                            string quizIdStr = qRow["QuizId"]?.ToString();
                            
                            if (requireQuiz && !string.IsNullOrEmpty(quizIdStr) && Guid.TryParse(quizIdStr, out Guid quizGuid))
                            {
                                // Auto-assign the assessment attempt to the candidate!
                                await _assessmentService.StartAttemptAsync(quizGuid, request.CandidateId, null);
                            }
                        }
                    }
                    catch (Exception ex)
                    {
                        // Log error but don't fail the move
                        Console.WriteLine($"Error auto-assigning quiz: {ex.Message}");
                    }
                }

                return new ApiResponseModel<bool>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = statusCode == 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> AddCandidateNote(AddNoteRequest request)
        {
            try
            {
                int isPublicInt = request.IsPublic ? 1 : 0;
                string query = $"EXEC USP_AddCandidateStageNote @CandidateId={request.CandidateId}, @ApplicationId={request.ApplicationId}, @StageId={request.StageId}, @NoteText=N'{(request.NoteText ?? "").Replace("'", "''")}', @CreatedBy=N'{(request.CreatedBy ?? "Admin").Replace("'", "''")}', @IsPublic={isPublicInt}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", Data = false, StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                return new ApiResponseModel<bool>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = statusCode == 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> UpdateCandidateRating(UpdateRatingRequest request)
        {
            try
            {
                string query = $"EXEC USP_UpdateCandidateRating @CandidateId={request.CandidateId}, @StageId={request.StageId}, @Rating={request.Rating}, @ProcessedBy=N'{(request.ProcessedBy ?? "Admin").Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", Data = false, StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                return new ApiResponseModel<bool>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = statusCode == 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<UnifiedTimelineDto>>> GetActivityTimeline(string id)
        {
            try
            {
                string query = $"EXEC USP_GetCandidateActivityTimeline @CandidateId={id}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<UnifiedTimelineDto>> { Success = true, Message = "No activity found", StatusCode = 200, Data = new List<UnifiedTimelineDto>() };
                }

                var firstRow = ds.Tables[0].Rows[0];
                int statusCode = firstRow.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(firstRow["ResultStatus"]) : 200;
                string message = firstRow.Table.Columns.Contains("ResultMessage") ? firstRow["ResultMessage"]?.ToString() : "Success";

                List<UnifiedTimelineDto> list = new List<UnifiedTimelineDto>();
                if (statusCode == 200)
                {
                    var dataTable = ds.Tables.Count > 1 ? ds.Tables[1] : ds.Tables[0];
                    foreach (DataRow r in dataTable.Rows)
                    {
                        string typeStr = r.Table.Columns.Contains("Type") ? r["Type"]?.ToString() : 
                                        (r.Table.Columns.Contains("type") ? r["type"]?.ToString() : "");

                        if (!string.IsNullOrEmpty(typeStr) && typeStr != "Success")
                        {
                            list.Add(new UnifiedTimelineDto
                            {
                                Type = typeStr,
                                Title = (r.Table.Columns.Contains("Title") ? r["Title"] : (r.Table.Columns.Contains("title") ? r["title"] : ""))?.ToString() ?? "",
                                Content = (r.Table.Columns.Contains("Content") ? r["Content"] : (r.Table.Columns.Contains("content") ? r["content"] : ""))?.ToString() ?? "",
                                CreatedDate = (r.Table.Columns.Contains("CreatedDate") ? r["CreatedDate"] : (r.Table.Columns.Contains("createdDate") ? r["createdDate"] : ""))?.ToString() ?? "",
                                UserName = (r.Table.Columns.Contains("UserName") ? r["UserName"] : (r.Table.Columns.Contains("userName") ? r["userName"] : ""))?.ToString() ?? "",
                                
                                CandidateId = r.Table.Columns.Contains("CandidateId") && r["CandidateId"] != DBNull.Value ? Convert.ToInt64(r["CandidateId"]) : (long?)null,
                                CandidateName = r.Table.Columns.Contains("CandidateName") ? r["CandidateName"]?.ToString() : null,
                                InterviewerName = r.Table.Columns.Contains("InterviewerName") ? r["InterviewerName"]?.ToString() : null,
                                Location = r.Table.Columns.Contains("Location") ? r["Location"]?.ToString() : null,
                                EventStatus = r.Table.Columns.Contains("EventStatus") ? r["EventStatus"]?.ToString() : null,
                                EventDate = r.Table.Columns.Contains("EventDate") ? r["EventDate"]?.ToString() : null,
                                EventTime = r.Table.Columns.Contains("EventTime") ? r["EventTime"]?.ToString() : null,
                                Color = r.Table.Columns.Contains("Color") ? r["Color"]?.ToString() : null,
                                ExtraDetails = r.Table.Columns.Contains("ExtraDetails") ? r["ExtraDetails"]?.ToString() : null
                            });
                        }
                    }
                }

                return new ApiResponseModel<List<UnifiedTimelineDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<UnifiedTimelineDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
        #endregion
    }
}
