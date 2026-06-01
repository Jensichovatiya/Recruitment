using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class JobService : IJobService
    {
        private readonly GeneralFunctions _gf;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public JobService(GeneralFunctions gf, IHttpContextAccessor httpContextAccessor)
        {
            _gf = gf;
            _httpContextAccessor = httpContextAccessor;
        }

        private string GetCurrentUserSessionId()
        {
            try
            {
                var httpContext = _httpContextAccessor.HttpContext;
                if (httpContext == null) return "System";
                var userIdClaim = httpContext.User?.FindFirst("sub")?.Value ?? httpContext.User?.FindFirst("userId")?.Value ?? httpContext.User?.FindFirst("nameidentifier")?.Value;
                return !string.IsNullOrEmpty(userIdClaim) ? userIdClaim : (httpContext.TraceIdentifier ?? "System");
            }
            catch { return "System"; }
        }

        #region job

        public async Task<ApiResponseModel<List<JobResponse>>> GetAllJobs()
        {
            try
            {
                string query = "EXEC USP_GetAllJobs NULL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<JobResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int totalRecords = row.Table.Columns.Contains("TotalRecords") && row["TotalRecords"] != DBNull.Value ? Convert.ToInt32(row["TotalRecords"]) : 0;

                List<JobResponse> list = new List<JobResponse>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<JobResponse>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<JobResponse>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list,
                    TotalRecords = totalRecords > 0 ? totalRecords : list.Count
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<JobResponse>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<JobResponse>> GetJobById(string id)
        {
            try
            {
                string query = $"EXEC USP_GetJobById @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<JobResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                JobResponse details = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<JobResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<JobResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<JobResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> UpdateJobPipeline(long jobId, int pipelineId)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "JobId", jobId },
                    { "PipelineId", pipelineId }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_UpdateJobPipeline", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                if (statusCode == 200)
                {
                    return new ApiResponseModel<bool> { Success = true, Message = message, Data = true, StatusCode = statusCode };
                }
                else
                {
                    return new ApiResponseModel<bool> { Success = false, Message = message, Data = false, StatusCode = statusCode };
                }
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<JobResponse>> AddEditJob(JobRequest request)
        {
            try
            {
                if (string.IsNullOrEmpty(request.UserActionBy)) request.UserActionBy = GetCurrentUserSessionId();
                if (string.IsNullOrEmpty(request.SourceFrom)) request.SourceFrom = "Web";

                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditJob @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<JobResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                JobResponse data = null;
                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    data = DataRowToObject.CreateItemFromRow<JobResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<JobResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<JobResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteJob(string id)
        {
            try
            {
                string query = $"EXEC USP_DeleteJob @Id=N'{id.Replace("'", "''")}'";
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

        public async Task<ApiResponseModel<JobPostLookupsDto>> GetJobPostLookups()
        {
            try
            {
                string query = "EXEC usp_GetJobPostLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<JobPostLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                JobPostLookupsDto lookups = new JobPostLookupsDto();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    lookups.Locations = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]);
                    lookups.Departments = ds.Tables.Count > 2 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]) : new List<LookupItemDto>();
                    lookups.Designations = ds.Tables.Count > 3 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]) : new List<LookupItemDto>();
                    lookups.EmploymentTypes = ds.Tables.Count > 4 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[4]) : new List<LookupItemDto>();
                }

                return new ApiResponseModel<JobPostLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<JobPostLookupsDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<JobsDashboardCardDto>>> GetJobsDashboard(string status, string search)
        {
            try
            {
                string query = $"EXEC USP_GetJobsDashboard @Status=N'{(status ?? "All").Replace("'", "''")}', @Search=N'{(search ?? "").Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<JobsDashboardCardDto>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int totalRecords = row.Table.Columns.Contains("TotalRecords") && row["TotalRecords"] != DBNull.Value ? Convert.ToInt32(row["TotalRecords"]) : 0;

                List<JobsDashboardCardDto> list = new List<JobsDashboardCardDto>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<JobsDashboardCardDto>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<JobsDashboardCardDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list,
                    TotalRecords = totalRecords > 0 ? totalRecords : list.Count
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<JobsDashboardCardDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<HiringTeamResponse>> SaveHiringTeam(HiringTeamRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditJobHiringTeam @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<HiringTeamResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                HiringTeamResponse data = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    string jsonResult = ds.Tables[1].Rows[0][0]?.ToString();
                    if (!string.IsNullOrEmpty(jsonResult))
                    {
                        data = JsonConvert.DeserializeObject<HiringTeamResponse>(jsonResult);
                    }
                }

                return new ApiResponseModel<HiringTeamResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<HiringTeamResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<JobDetailResponse>> GetDetailedJobInfo()
        {
            try
            {
                string query = "EXEC USP_GetDetailedJobInfo";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<JobDetailResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                JobDetailResponse data = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    string jsonResult = ds.Tables[1].Rows[0][0]?.ToString();
                    if (!string.IsNullOrEmpty(jsonResult))
                    {
                        data = JsonConvert.DeserializeObject<JobDetailResponse>(jsonResult);
                    }
                }

                return new ApiResponseModel<JobDetailResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<JobDetailResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<JobPipelineCandidateDto>>> GetJobPipelineCandidates(string id)
        {
            try
            {
                string query = $"EXEC USP_GetJobPipelineCandidates @JobId=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<JobPipelineCandidateDto>> { Success = true, Message = "No candidates found", StatusCode = 200, Data = new List<JobPipelineCandidateDto>() };
                }

                var firstRow = ds.Tables[0].Rows[0];
                int statusCode = firstRow.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(firstRow["ResultStatus"]) : 200;
                string message = firstRow.Table.Columns.Contains("ResultMessage") ? firstRow["ResultMessage"]?.ToString() : "Success";

                List<JobPipelineCandidateDto> list = new List<JobPipelineCandidateDto>();

                if (statusCode == 200)
                {
                    foreach (DataRow r in ds.Tables[0].Rows)
                    {
                        // Check for CandidateId column (ignoring status-only rows)
                        if (r.Table.Columns.Contains("CandidateId") && r["CandidateId"] != DBNull.Value)
                        {
                            list.Add(new JobPipelineCandidateDto
                            {
                                CandidateId = Convert.ToInt64(r["CandidateId"]),
                                FirstName = (r.Table.Columns.Contains("FirstName") ? r["FirstName"] : (r.Table.Columns.Contains("firstName") ? r["firstName"] : ""))?.ToString() ?? "",
                                LastName = (r.Table.Columns.Contains("LastName") ? r["LastName"] : (r.Table.Columns.Contains("lastName") ? r["lastName"] : ""))?.ToString() ?? "",
                                Email = (r.Table.Columns.Contains("Email") ? r["Email"] : (r.Table.Columns.Contains("email") ? r["email"] : ""))?.ToString() ?? "",
                                StageName = (r.Table.Columns.Contains("StageName") ? r["StageName"] : (r.Table.Columns.Contains("stageName") ? r["stageName"] : ""))?.ToString() ?? "",
                                Rating = r.Table.Columns.Contains("Rating") && r["Rating"] != DBNull.Value ? Convert.ToInt32(r["Rating"]) : 0,
                                CreatedDate = (r.Table.Columns.Contains("CreatedDate") ? r["CreatedDate"] : (r.Table.Columns.Contains("createdDate") ? r["createdDate"] : ""))?.ToString() ?? ""
                            });
                        }
                    }
                }

                return new ApiResponseModel<List<JobPipelineCandidateDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<JobPipelineCandidateDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<UnifiedTimelineDto>>> GetJobTimeline(string id, int pageNumber = 1, int pageSize = 5)
        {
            try
            {
                string query = $"EXEC USP_GetJobTimeline @JobId=N'{id.Replace("'", "''")}', @PageNumber={pageNumber}, @PageSize={pageSize}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    // If no rows, it might just be a success with no data
                    return new ApiResponseModel<List<UnifiedTimelineDto>> { Success = true, Message = "No activity found", StatusCode = 200, Data = new List<UnifiedTimelineDto>() };
                }

                var firstRow = ds.Tables[0].Rows[0];
                int statusCode = firstRow.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(firstRow["ResultStatus"]) : 200;
                string message = firstRow.Table.Columns.Contains("ResultMessage") ? firstRow["ResultMessage"]?.ToString() : "Success";
                int totalRecords = firstRow.Table.Columns.Contains("TotalRecords") && firstRow["TotalRecords"] != DBNull.Value ? Convert.ToInt32(firstRow["TotalRecords"]) : 0;

                List<UnifiedTimelineDto> list = new List<UnifiedTimelineDto>();

                if (statusCode == 200)
                {
                    var dataTable = ds.Tables.Count > 1 ? ds.Tables[1] : ds.Tables[0];
                    foreach (DataRow r in dataTable.Rows)
                    {
                        // Check for Type column by index or name
                        string typeStr = r.Table.Columns.Contains("Type") ? r["Type"]?.ToString() : 
                                        (r.Table.Columns.Contains("type") ? r["type"]?.ToString() : "");

                        // Skip status headers or success placeholders if they are not actual events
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
                    TotalRecords = totalRecords,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<UnifiedTimelineDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<HiringTeamDetailDto>>> GetJobHiringTeam(string id)
        {
            try
            {
                string query = $"EXEC USP_GetJobHiringTeam @JobId=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<HiringTeamDetailDto>> { Success = true, Message = "No team members found", StatusCode = 200, Data = new List<HiringTeamDetailDto>() };
                }

                var firstRow = ds.Tables[0].Rows[0];
                int statusCode = firstRow.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(firstRow["ResultStatus"]) : 200;
                string message = firstRow.Table.Columns.Contains("ResultMessage") ? firstRow["ResultMessage"]?.ToString() : "Success";

                List<HiringTeamDetailDto> list = new List<HiringTeamDetailDto>();

                if (statusCode == 200)
                {
                    foreach (DataRow r in ds.Tables[0].Rows)
                    {
                        // Check for EmployeeName column (ignoring status-only rows)
                        string empName = (r.Table.Columns.Contains("EmployeeName") ? r["EmployeeName"] : 
                                         (r.Table.Columns.Contains("employeeName") ? r["employeeName"] : ""))?.ToString() ?? "";

                        if (!string.IsNullOrEmpty(empName))
                        {
                            list.Add(new HiringTeamDetailDto
                            {
                                EmployeeName = empName,
                                Designation = (r.Table.Columns.Contains("Designation") ? r["Designation"] : (r.Table.Columns.Contains("designation") ? r["designation"] : ""))?.ToString() ?? "",
                                Email = (r.Table.Columns.Contains("Email") ? r["Email"] : (r.Table.Columns.Contains("email") ? r["email"] : ""))?.ToString() ?? "",
                                MobileNo = (r.Table.Columns.Contains("MobileNo") ? r["MobileNo"] : (r.Table.Columns.Contains("mobileNo") ? r["mobileNo"] : ""))?.ToString() ?? ""
                            });
                        }
                    }
                }

                return new ApiResponseModel<List<HiringTeamDetailDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list,
                    TotalRecords = list.Count
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<HiringTeamDetailDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
        public async Task<ApiResponseModel<bool>> SaveScreeningQuestions(long jobId, List<string> questions)
        {
            try
            {
                string json = JsonConvert.SerializeObject(questions);
                string query = $"EXEC USP_SaveJobScreeningQuestions @JobId={jobId}, @JsonData=N'{json.Replace("'", "''")}'";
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

        public async Task<ApiResponseModel<List<string>>> GetScreeningQuestions(long jobId)
        {
            try
            {
                string query = $"EXEC USP_GetJobScreeningQuestions @JobId={jobId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<List<string>> { Success = true, Message = "Success", StatusCode = 200, Data = new List<string>() };
                }

                List<string> list = new List<string>();
                if (ds.Tables.Count > 0)
                {
                    foreach (DataRow r in ds.Tables[0].Rows)
                    {
                        if (r.Table.Columns.Contains("QuestionText") && r["QuestionText"] != DBNull.Value)
                        {
                            list.Add(r["QuestionText"].ToString());
                        }
                    }
                }

                return new ApiResponseModel<List<string>>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<string>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
        #endregion

        #region Job Notes
        public async Task<ApiResponseModel<List<JobNoteDto>>> GetJobNotes(string jobId)
        {
            try
            {
                string query = $"EXEC USP_GetJobNotes @JobId=N'{jobId.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<List<JobNoteDto>> { Success = true, Message = "Success", StatusCode = 200, Data = new List<JobNoteDto>() };

                var firstRow = ds.Tables[0].Rows[0];
                int statusCode = firstRow.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(firstRow["ResultStatus"]) : 200;
                string message = firstRow.Table.Columns.Contains("ResultMessage") ? firstRow["ResultMessage"]?.ToString() : "Success";

                List<JobNoteDto> list = new List<JobNoteDto>();

                if (statusCode == 200)
                {
                    var dataTable = ds.Tables.Count > 1 ? ds.Tables[1] : ds.Tables[0];
                    foreach (DataRow r in dataTable.Rows)
                    {
                        list.Add(new JobNoteDto
                        {
                            NoteId = r.Table.Columns.Contains("NoteId") && r["NoteId"] != DBNull.Value ? Convert.ToInt64(r["NoteId"]) : 0,
                            JobId = r.Table.Columns.Contains("JobId") && r["JobId"] != DBNull.Value ? Convert.ToInt64(r["JobId"]) : 0,
                            NoteText = r.Table.Columns.Contains("NoteText") ? r["NoteText"]?.ToString() : "",
                            UserName = r.Table.Columns.Contains("UserName") ? r["UserName"]?.ToString() : "",
                            CreatedDate = r.Table.Columns.Contains("CreatedDate") ? r["CreatedDate"]?.ToString() : ""
                        });
                    }
                }

                return new ApiResponseModel<List<JobNoteDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<JobNoteDto>> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> AddJobNote(string jobId, string noteText, string createdBy)
        {
            try
            {
                long actualJobId = await GetActualJobId(jobId);
                if (actualJobId == 0) return new ApiResponseModel<bool> { Success = false, Message = "Invalid JobId", StatusCode = 400 };

                string query = $"EXEC USP_AddJobNote @JobId={actualJobId}, @NoteText=N'{noteText.Replace("'", "''")}', @CreatedBy=N'{createdBy.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<bool> { Success = false, Message = "Failed to add note", StatusCode = 500 };

                var firstRow = ds.Tables[0].Rows[0];
                int statusCode = firstRow.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(firstRow["ResultStatus"]) : 200;
                string message = firstRow.Table.Columns.Contains("ResultMessage") ? firstRow["ResultMessage"]?.ToString() : "Success";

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
                return new ApiResponseModel<bool> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteJobNote(string jobId, long noteId)
        {
            try
            {
                long actualJobId = await GetActualJobId(jobId);
                if (actualJobId == 0) return new ApiResponseModel<bool> { Success = false, Message = "Invalid JobId", StatusCode = 400 };

                string query = $"EXEC USP_DeleteJobNote @JobId={actualJobId}, @NoteId={noteId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<bool> { Success = false, Message = "Failed to delete note", StatusCode = 500 };

                var firstRow = ds.Tables[0].Rows[0];
                int statusCode = firstRow.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(firstRow["ResultStatus"]) : 200;
                string message = firstRow.Table.Columns.Contains("ResultMessage") ? firstRow["ResultMessage"]?.ToString() : "Success";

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
                return new ApiResponseModel<bool> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        private async Task<long> GetActualJobId(string jobId)
        {
            if (long.TryParse(jobId, out long parsedId)) return parsedId;
            
            string query = $"SELECT JobId FROM Tracket_Master_job WHERE Guid = N'{jobId.Replace("'", "''")}'";
            System.Data.DataSet ds = await _gf.GetDataSetFromQueryAsync(query);
            if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
            {
                return Convert.ToInt64(ds.Tables[0].Rows[0]["JobId"]);
            }
            return 0;
        }
        #endregion
    }
}