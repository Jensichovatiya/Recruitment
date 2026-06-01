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

        public async Task<ApiResponseModel<JobPipelineResponseDto>> GetJobPipelineCandidates(string id)
        {
            try
            {
                string query = $"EXEC USP_GetJobPipelineCandidates @JobId=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<JobPipelineResponseDto> { Success = false, Message = "No candidates found", StatusCode = 404, Data = null };
                }

                var firstRow = ds.Tables[0].Rows[0];
                int statusCode = firstRow.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(firstRow["ResultStatus"]) : 200;
                string message = firstRow.Table.Columns.Contains("ResultMessage") ? firstRow["ResultMessage"]?.ToString() ?? "Success" : "Success";

                if (statusCode != 200)
                {
                    return new ApiResponseModel<JobPipelineResponseDto> { Success = false, Message = message, StatusCode = statusCode };
                }

                JobPipelineResponseDto data = null;
                if (ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    string jsonResult = ds.Tables[1].Rows[0][0]?.ToString();
                    if (!string.IsNullOrEmpty(jsonResult))
                    {
                        data = JsonConvert.DeserializeObject<JobPipelineResponseDto>(jsonResult);
                    }
                }

                return new ApiResponseModel<JobPipelineResponseDto>
                {
                    Success = true,
                    Message = message,
                    StatusCode = 200,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<JobPipelineResponseDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<UnifiedTimelineDto>>> GetJobTimeline(string id)
        {
            try
            {
                string query = $"EXEC USP_GetJobTimeline @JobId=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    // If no rows, it might just be a success with no data
                    return new ApiResponseModel<List<UnifiedTimelineDto>> { Success = true, Message = "No activity found", StatusCode = 200, Data = new List<UnifiedTimelineDto>() };
                }

                var firstRow = ds.Tables[0].Rows[0];
                int statusCode = firstRow.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(firstRow["ResultStatus"]) : 200;
                string message = firstRow.Table.Columns.Contains("ResultMessage") ? firstRow["ResultMessage"]?.ToString() : "Success";

                List<UnifiedTimelineDto> list = new List<UnifiedTimelineDto>();

                if (statusCode == 200)
                {
                    foreach (DataRow r in ds.Tables[0].Rows)
                    {
                        // Check for Type column by index or name
                        string typeStr = r.Table.Columns.Contains("Type") ? r["Type"]?.ToString() : 
                                        (r.Table.Columns.Contains("type") ? r["type"]?.ToString() : "");

                        if (!string.IsNullOrEmpty(typeStr))
                        {
                            list.Add(new UnifiedTimelineDto
                            {
                                Type = typeStr,
                                Title = (r.Table.Columns.Contains("Title") ? r["Title"] : (r.Table.Columns.Contains("title") ? r["title"] : ""))?.ToString() ?? "",
                                Content = (r.Table.Columns.Contains("Content") ? r["Content"] : (r.Table.Columns.Contains("content") ? r["content"] : ""))?.ToString() ?? "",
                                CreatedDate = (r.Table.Columns.Contains("CreatedDate") ? r["CreatedDate"] : (r.Table.Columns.Contains("createdDate") ? r["createdDate"] : ""))?.ToString() ?? "",
                                UserName = (r.Table.Columns.Contains("UserName") ? r["UserName"] : (r.Table.Columns.Contains("userName") ? r["userName"] : ""))?.ToString() ?? ""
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
                                EmployeeId = r.Table.Columns.Contains("EmployeeId") ? Convert.ToInt64(r["EmployeeId"]) : 0,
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
                    return new ApiResponseModel<List<string>> { Success = true, Message = "No questions found", StatusCode = 200, Data = new List<string>() };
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
        public async Task<ApiResponseModel<List<JobBoostPackageDto>>> GetBoostPackagesAsync()
        {
            try
            {
                string query = "EXEC USP_GetJobBoostPackages";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<JobBoostPackageDto>> { Success = true, Message = "No packages found", StatusCode = 200, Data = new List<JobBoostPackageDto>() };
                }

                List<JobBoostPackageDto> list = new List<JobBoostPackageDto>();
                foreach (DataRow r in ds.Tables[0].Rows)
                {
                    list.Add(new JobBoostPackageDto
                    {
                        Id = Convert.ToInt32(r["Id"]),
                        Name = r["Name"]?.ToString(),
                        Price = Convert.ToDecimal(r["Price"]),
                        Description = r["Description"]?.ToString(),
                        Limit = Convert.ToInt32(r["Limit"])
                    });
                }

                return new ApiResponseModel<List<JobBoostPackageDto>>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<JobBoostPackageDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
        public async Task<ApiResponseModel<List<NoteDto>>> GetJobNotes(long jobId)
        {
            try
            {
                string query = $"EXEC usp_GetJobNotes @JobId={jobId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<NoteDto>> { Success = true, Message = "No notes found", StatusCode = 200, Data = new List<NoteDto>() };
                }

                List<NoteDto> list = new List<NoteDto>();
                if (ds.Tables.Count > 1)
                {
                    foreach (DataRow r in ds.Tables[1].Rows)
                    {
                        list.Add(new NoteDto
                        {
                            NoteId = Convert.ToInt64(r["NoteId"]),
                            NoteText = (r.Table.Columns.Contains("Content") ? r["Content"] : (r.Table.Columns.Contains("NoteText") ? r["NoteText"] : ""))?.ToString() ?? "",
                            UserName = (r.Table.Columns.Contains("UserName") ? r["UserName"] : "")?.ToString() ?? "",
                            CreatedDate = (r.Table.Columns.Contains("CreatedDate") ? r["CreatedDate"] : "")?.ToString() ?? ""
                        });
                    }
                }

                return new ApiResponseModel<List<NoteDto>>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<NoteDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> AddJobNote(JobNoteRequest request)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "JobId", request.JobId },
                    { "Content", request.NoteText },
                    { "CreatedBy", GetCurrentUserSessionId() }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("usp_AddJobNote", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "Failed to add note", Data = false, StatusCode = 500 };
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

        public async Task<ApiResponseModel<bool>> DeleteJobNote(long noteId)
        {
            try
            {
                string query = $"EXEC usp_DeleteJobNote @NoteId={noteId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "Failed to delete note", Data = false, StatusCode = 500 };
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
        #endregion
    }
}
