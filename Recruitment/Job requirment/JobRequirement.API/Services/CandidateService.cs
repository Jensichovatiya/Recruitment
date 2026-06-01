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

        public CandidateService(GeneralFunctions gf)
        {
            _gf = gf;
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

                // Compute CurrentJobTitle and HighestQualification
                if (details.Experience != null && details.Experience.Any())
                {
                    var currentJob = details.Experience.OrderByDescending(e => e.IsCurrent).ThenByDescending(e => e.FromDate).FirstOrDefault();
                    if (currentJob != null)
                    {
                        details.CurrentJobTitle = currentJob.JobTitle;
                    }
                }

                if (details.EducationList != null && details.EducationList.Any())
                {
                    var highestEdu = details.EducationList.OrderByDescending(e => e.IsCurrentlyStudying).ThenByDescending(e => e.StartDate).FirstOrDefault();
                    if (highestEdu != null)
                    {
                        details.HighestQualification = highestEdu.Degree;
                    }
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
                string query = $"EXEC USP_MoveCandidateStage @CandidateId={request.CandidateId}, @StageId={request.StageId}, @Rating={request.Rating}, @Notes=N'{(request.Notes ?? "").Replace("'", "''")}', @ProcessedBy=N'{(request.ProcessedBy ?? "Admin").Replace("'", "''")}'";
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

        public async Task<ApiResponseModel<bool>> AddCandidateNote(AddNoteRequest request)
        {
            try
            {
                string query = $"EXEC USP_AddCandidateStageNote @CandidateId={request.CandidateId}, @StageId={request.StageId}, @NoteText=N'{(request.NoteText ?? "").Replace("'", "''")}', @CreatedBy=N'{(request.CreatedBy ?? "Admin").Replace("'", "''")}'";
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

        public async Task<ApiResponseModel<List<ActivityTimelineDto>>> GetActivityTimeline(string id)
        {
            try
            {
                string query = $"EXEC USP_GetCandidateActivityTimeline @CandidateId={id}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<ActivityTimelineDto>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<ActivityTimelineDto> list = new List<ActivityTimelineDto>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    DataTable dt = ds.Tables[1];
                    foreach (DataRow r in dt.Rows)
                    {
                        list.Add(new ActivityTimelineDto
                        {
                            Title = r.Table.Columns.Contains("Title") ? r["Title"]?.ToString() : "",
                            Description = r.Table.Columns.Contains("Description") ? r["Description"]?.ToString() : "",
                            Timestamp = r.Table.Columns.Contains("CreatedDate") && r["CreatedDate"] != DBNull.Value ? Convert.ToDateTime(r["CreatedDate"]).ToString("yyyy-MM-ddTHH:mm:ss") : "",
                            User = r.Table.Columns.Contains("UserName") ? r["UserName"]?.ToString() : "",
                            IconType = r.Table.Columns.Contains("IconType") ? r["IconType"]?.ToString() : "",
                            Color = r.Table.Columns.Contains("Color") ? r["Color"]?.ToString() : ""
                        });
                    }
                }

                return new ApiResponseModel<List<ActivityTimelineDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<ActivityTimelineDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
        #endregion
    }
}
