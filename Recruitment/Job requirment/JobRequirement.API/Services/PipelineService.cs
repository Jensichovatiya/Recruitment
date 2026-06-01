using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class PipelineService : IPipelineService
    {
        private readonly GeneralFunctions _gf;

        public PipelineService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        #region Pipeline

        public async Task<ApiResponseModel<List<Dictionary<string, object>>>> GetAllPipelines()
        {
            try
            {
                string query = "EXEC USP_GetAllPipelines";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<Dictionary<string, object>>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<Dictionary<string, object>> list = new List<Dictionary<string, object>>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    DataTable dtPipelines = ds.Tables[1];
                    DataTable dtStages = ds.Tables.Count > 2 ? ds.Tables[2] : null;
                    DataTable dtCandidates = ds.Tables.Count > 3 ? ds.Tables[3] : null;

                    var seenPipelineIds = new HashSet<long>();
                    foreach (DataRow pRow in dtPipelines.Rows)
                    {
                        var pipelineId = pRow.Table.Columns.Contains("PipelineId") ? Convert.ToInt64(pRow["PipelineId"]) : 0;
                        if (pipelineId == 0 || seenPipelineIds.Contains(pipelineId)) continue;
                        seenPipelineIds.Add(pipelineId);

                        var pipeDict = new Dictionary<string, object>
                        {
                            { "pipelineId", pipelineId },
                            { "pipelineName", pRow.Table.Columns.Contains("PipelineName") ? pRow["PipelineName"]?.ToString() : "" },
                            { "isDefault", pRow.Table.Columns.Contains("IsDefault") && Convert.ToBoolean(pRow["IsDefault"]) },
                            { "createdDate", pRow.Table.Columns.Contains("CreatedDate") && pRow["CreatedDate"] != DBNull.Value ? Convert.ToDateTime(pRow["CreatedDate"]).ToString("yyyy-MM-ddTHH:mm:ss") : "" }
                        };

                        var stagesList = new List<Dictionary<string, object>>();
                        if (dtStages != null)
                        {
                            var seenStageIds = new HashSet<long>();
                            var pipeStages = dtStages.AsEnumerable().Where(s => s.Table.Columns.Contains("PipelineId") && Convert.ToInt64(s["PipelineId"]) == pipelineId);
                            foreach (var sRow in pipeStages)
                            {
                                var stageId = sRow.Table.Columns.Contains("StageId") ? Convert.ToInt64(sRow["StageId"]) : 0;
                                if (stageId == 0 || seenStageIds.Contains(stageId)) continue;
                                seenStageIds.Add(stageId);

                                var stageDict = new Dictionary<string, object>
                                {
                                    { "stageId", stageId },
                                    { "stageName", sRow.Table.Columns.Contains("StageName") ? sRow["StageName"]?.ToString() : "" },
                                    { "orderNo", sRow.Table.Columns.Contains("OrderNo") ? Convert.ToInt32(sRow["OrderNo"]) : 0 },
                                    { "colorCode", sRow.Table.Columns.Contains("colorCode") ? sRow["colorCode"]?.ToString() :
                                                   (sRow.Table.Columns.Contains("ColorCode") ? sRow["ColorCode"]?.ToString() :
                                                   (sRow.Table.Columns.Contains("color") ? sRow["color"]?.ToString() : "#6b7280")) },
                                    { "slaHours", sRow.Table.Columns.Contains("SlaHours") && sRow["SlaHours"] != DBNull.Value ? Convert.ToInt32(sRow["SlaHours"]) : 0 },
                                    { "autoRejectDays", sRow.Table.Columns.Contains("AutoRejectDays") && sRow["AutoRejectDays"] != DBNull.Value ? Convert.ToInt32(sRow["AutoRejectDays"]) : 0 },
                                    { "requireQuiz", sRow.Table.Columns.Contains("RequireQuiz") && sRow["RequireQuiz"] != DBNull.Value && Convert.ToBoolean(sRow["RequireQuiz"]) },
                                    { "quizId", sRow.Table.Columns.Contains("QuizId") ? sRow["QuizId"]?.ToString() : null },
                                    { "requireInterview", sRow.Table.Columns.Contains("RequireInterview") && sRow["RequireInterview"] != DBNull.Value && Convert.ToBoolean(sRow["RequireInterview"]) },
                                    { "interviewType", sRow.Table.Columns.Contains("InterviewType") ? sRow["InterviewType"]?.ToString() : null },
                                    { "requireApproval", sRow.Table.Columns.Contains("RequireApproval") && sRow["RequireApproval"] != DBNull.Value && Convert.ToBoolean(sRow["RequireApproval"]) },
                                    { "approver", sRow.Table.Columns.Contains("Approver") ? sRow["Approver"]?.ToString() : null },
                                    { "autoEmail", sRow.Table.Columns.Contains("AutoEmail") && sRow["AutoEmail"] != DBNull.Value && Convert.ToBoolean(sRow["AutoEmail"]) },
                                    { "emailTemplate", sRow.Table.Columns.Contains("EmailTemplate") ? sRow["EmailTemplate"]?.ToString() : null },
                                    { "avgTimeInStage", sRow.Table.Columns.Contains("avgTimeInStage") && sRow["avgTimeInStage"] != DBNull.Value ? Convert.ToDouble(sRow["avgTimeInStage"]) :
                                                        (sRow.Table.Columns.Contains("AvgTimeInStage") && sRow["AvgTimeInStage"] != DBNull.Value ? Convert.ToDouble(sRow["AvgTimeInStage"]) : 0.0) },
                                    { "candidateCount", 0 }
                                };

                                var candidatesList = new List<Dictionary<string, object>>();
                                if (dtCandidates != null)
                                {
                                    var seenCandidateIds = new HashSet<long>();
                                    var stageCandidates = dtCandidates.AsEnumerable().Where(c => c.Table.Columns.Contains("StageId") && Convert.ToInt64(c["StageId"]) == stageId);
                                    foreach (var cRow in stageCandidates)
                                    {
                                        var candidateId = cRow.Table.Columns.Contains("CandidateId") ? Convert.ToInt64(cRow["CandidateId"]) : 0;
                                        if (candidateId == 0 || seenCandidateIds.Contains(candidateId)) continue;
                                        seenCandidateIds.Add(candidateId);

                                        candidatesList.Add(new Dictionary<string, object>
                                        {
                                            { "candidateId", candidateId },
                                            { "firstName", cRow.Table.Columns.Contains("FirstName") ? cRow["FirstName"]?.ToString() : "" },
                                            { "lastName", cRow.Table.Columns.Contains("LastName") ? cRow["LastName"]?.ToString() : "" },
                                            { "email", cRow.Table.Columns.Contains("Email") ? cRow["Email"]?.ToString() : "" },
                                            { "rating", cRow.Table.Columns.Contains("Rating") ? Convert.ToInt32(cRow["Rating"]) : 0 },
                                            { "daysInStage", cRow.Table.Columns.Contains("daysInStage") ? Convert.ToInt32(cRow["daysInStage"]) : (cRow.Table.Columns.Contains("DaysInStage") ? Convert.ToInt32(cRow["DaysInStage"]) : 0) },
                                            { "appliedFor", cRow.Table.Columns.Contains("appliedFor") ? cRow["appliedFor"]?.ToString() : (cRow.Table.Columns.Contains("AppliedFor") ? cRow["AppliedFor"]?.ToString() : "") }
                                        });
                                    }
                                }
                                stageDict["candidates"] = candidatesList;
                                stageDict["candidateCount"] = candidatesList.Count;
                                stagesList.Add(stageDict);
                            }
                        }
                        pipeDict["stages"] = stagesList.OrderBy(s => s["orderNo"]).ToList();
                        list.Add(pipeDict);
                    }
                }

                return new ApiResponseModel<List<Dictionary<string, object>>>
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
                return new ApiResponseModel<List<Dictionary<string, object>>> { Success = false, Message = "Error fetching pipelines: " + ex.Message, Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<string>> SeedJobData(long jobId)
        {
            try
            {
                string query = $"EXEC USP_SeedJobData @JobId={jobId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    var row = ds.Tables[0].Rows[0];
                    int statusCode = Convert.ToInt32(row["ResultStatus"]);
                    string message = row["ResultMessage"]?.ToString() ?? "";

                    return new ApiResponseModel<string> { Success = statusCode == 200, Message = message, StatusCode = statusCode };
                }

                return new ApiResponseModel<string> { Success = false, Message = "No response from database", StatusCode = 500 };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<string> { Success = false, Message = "Error seeding job data: " + ex.Message, StatusCode = 500 };
            }
        }
        public async Task<ApiResponseModel<string>> SeedCandidates()
        {
            try
            {
                string query = "EXEC USP_SeedCandidates";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    var row = ds.Tables[0].Rows[0];
                    int statusCode = Convert.ToInt32(row["ResultStatus"]);
                    string message = row["ResultMessage"]?.ToString() ?? "";

                    return new ApiResponseModel<string> { Success = statusCode == 200, Message = message, StatusCode = statusCode };
                }

                return new ApiResponseModel<string> { Success = false, Message = "No response from database", StatusCode = 500 };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<string> { Success = false, Message = "Error seeding candidates: " + ex.Message, StatusCode = 500 };
            }
        }


        public async Task<ApiResponseModel<PipelineResponse>> GetPipelineById(long pipelineId)
        {
            try
            {
                string query = $"EXEC USP_GetPipelineById @Id='{pipelineId}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<PipelineResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                PipelineResponse details = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<PipelineResponse>(ds.Tables[1].Rows[0]);

                    // Table 2: Stages
                    if (ds.Tables.Count > 2)
                    {
                        details.Stages = DataRowToObject.CreateListFromTable<StageDto>(ds.Tables[2]);
                    }

                    // Table 3: Candidates
                    if (ds.Tables.Count > 3)
                    {
                        var allCandidates = DataRowToObject.CreateListFromTable<CandidateResponse>(ds.Tables[3]);
                        details.Candidates = allCandidates;

                        if (details.Stages != null)
                        {
                            foreach (var stage in details.Stages)
                            {
                                stage.Candidates = allCandidates.Where(c => c.StageId == stage.StageId || c.StageId == stage.Id).ToList();
                                stage.CandidateCount = stage.Candidates.Count;
                            }
                        }
                    }

                    // Table 4: Dashboard Summary Analytics
                    if (ds.Tables.Count > 4 && ds.Tables[4].Rows.Count > 0)
                    {
                        var summary = ds.Tables[4].Rows[0];
                        details.TotalInPipeline = summary["totalInPipeline"] != DBNull.Value ? Convert.ToInt32(summary["totalInPipeline"]) : 0;
                        details.ConversionRate = summary["conversionRate"] != DBNull.Value ? Convert.ToInt32(summary["conversionRate"]) : 0;
                        details.AvgTimePerStage = summary["avgTimePerStage"] != DBNull.Value ? Convert.ToDouble(summary["avgTimePerStage"]) : 0;
                        details.BottleneckStageName = summary["bottleneckStageName"]?.ToString();
                    }
                }

                return new ApiResponseModel<PipelineResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<PipelineResponse> { Success = false, Message = "Error fetching pipeline", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> AddEditPipeline(PipelineRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditPipeline @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<object> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                object data = null;
                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    var details = DataRowToObject.CreateItemFromRow<PipelineResponse>(ds.Tables[1].Rows[0]);

                    // Table 2: Stages
                    if (ds.Tables.Count > 2)
                    {
                        details.Stages = DataRowToObject.CreateListFromTable<StageDto>(ds.Tables[2]);
                    }

                    // Table 3: Candidates
                    if (ds.Tables.Count > 3)
                    {
                        details.Candidates = DataRowToObject.CreateListFromTable<CandidateResponse>(ds.Tables[3]);
                    }
                    data = details;
                }

                return new ApiResponseModel<object>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object> { Success = false, Message = "Error saving pipeline", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeletePipelineAsync(int pipelineId, bool forceDelete = false)
        {
            try
            {
                using (var connection = new Microsoft.Data.SqlClient.SqlConnection(DbConnectionFactory.ConnectionString))
                {
                    await connection.OpenAsync();

                    using (var command = new Microsoft.Data.SqlClient.SqlCommand("USP_DeletePipeline", connection))
                    {
                        command.CommandType = CommandType.StoredProcedure;

                        command.Parameters.Add("@PipelineId", SqlDbType.Int).Value = pipelineId;
                        command.Parameters.Add("@ForceDelete", SqlDbType.Bit).Value = forceDelete;

                        using (var reader = await command.ExecuteReaderAsync())
                        {
                            if (await reader.ReadAsync())
                            {
                                int resultStatus = reader.GetInt32(0);      // ResultStatus
                                string resultMessage = reader.GetString(1); // ResultMessage

                                return new ApiResponseModel<bool>
                                {
                                    Success = resultStatus == 200,
                                    Message = resultMessage,
                                    StatusCode = resultStatus,
                                    Data = resultStatus == 200
                                };
                            }
                        }
                    }
                }

                return new ApiResponseModel<bool> { Success = false, Message = "Failed to delete pipeline.", Data = false, StatusCode = 500 };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting pipeline: " + ex.Message, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> AddStageToPipeline(PipelineStageRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddStageToPipeline @JsonData=N'{json.Replace("'", "''")}'";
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
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = statusCode == 200 || statusCode == 201
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error adding stage", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<PipelineStageLookupsDto>> GetPipelineStageLookups()
        {
            try
            {
                string query = "EXEC usp_GetPipelineStageLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<PipelineStageLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var lookups = new PipelineStageLookupsDto();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    lookups.Stages = DataRowToObject.CreateListFromTable<PipelineStageDto>(ds.Tables[1]);

                    if (ds.Tables.Count > 2)
                        lookups.Quizzes = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]);

                    if (ds.Tables.Count > 3)
                        lookups.InterviewTypes = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]);

                    if (ds.Tables.Count > 4)
                        lookups.ApproverRoles = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[4]);
                }

                return new ApiResponseModel<PipelineStageLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<PipelineStageLookupsDto> { Success = false, Message = "Error fetching lookups", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<PipelineDashboardResponseDto>> GetDashboardSummary(long? pipelineId, long? jobId = null)
        {
            try
            {
                string query = $"EXEC USP_GetPipelineDashboard @PipelineId={(pipelineId.HasValue ? pipelineId.ToString() : "NULL")}, @JobId={(jobId.HasValue ? jobId.ToString() : "NULL")}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<PipelineDashboardResponseDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var response = new PipelineDashboardResponseDto();
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    string jsonResult = ds.Tables[1].Rows[0][0]?.ToString();
                    if (!string.IsNullOrEmpty(jsonResult))
                    {
                        response = JsonConvert.DeserializeObject<PipelineDashboardResponseDto>(jsonResult);
                    }
                }

                return new ApiResponseModel<PipelineDashboardResponseDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = response
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<PipelineDashboardResponseDto> { Success = false, Message = "Error fetching dashboard summary", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<PipelineTemplateDto>>> GetPipelineTemplates()
        {
            try
            {
                string query = "EXEC USP_GetPipelineTemplates";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<PipelineTemplateDto>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<PipelineTemplateDto> list = new List<PipelineTemplateDto>();
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    string jsonResult = ds.Tables[1].Rows[0][0]?.ToString();
                    if (!string.IsNullOrEmpty(jsonResult))
                    {
                        list = JsonConvert.DeserializeObject<List<PipelineTemplateDto>>(jsonResult);
                    }
                }

                return new ApiResponseModel<List<PipelineTemplateDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<PipelineTemplateDto>> { Success = false, Message = "Error fetching templates", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<AssignPipelineResponse>> AssignPipelineToJob(AssignPipelineRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AssignPipelineToJob @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<AssignPipelineResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                AssignPipelineResponse response = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    string jsonResult = ds.Tables[1].Rows[0][0]?.ToString();
                    if (!string.IsNullOrEmpty(jsonResult))
                    {
                        response = JsonConvert.DeserializeObject<AssignPipelineResponse>(jsonResult);
                    }
                }

                return new ApiResponseModel<AssignPipelineResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = response
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AssignPipelineResponse> { Success = false, Message = "Error assigning pipeline", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<DuplicatePipelineResponse>> DuplicatePipeline(long pipelineId)
        {
            try
            {
                string query = $"EXEC USP_DuplicatePipeline @PipelineId='{pipelineId}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<DuplicatePipelineResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                DuplicatePipelineResponse response = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    string jsonResult = ds.Tables[1].Rows[0][0]?.ToString();
                    if (!string.IsNullOrEmpty(jsonResult))
                    {
                        response = JsonConvert.DeserializeObject<DuplicatePipelineResponse>(jsonResult);
                    }
                }

                return new ApiResponseModel<DuplicatePipelineResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = response
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DuplicatePipelineResponse> { Success = false, Message = "Error duplicating pipeline", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion

        public async Task<ApiResponseModel<string>> ScheduleInterview(InterviewScheduleRequest request)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateId", request.CandidateId },
                    { "JobId", request.JobId },
                    { "StageId", request.StageId },
                    { "InterviewerId", request.InterviewerId },
                    { "InterviewDate", request.InterviewDate },
                    { "StartTime", request.StartTime },
                    { "EndTime", request.EndTime },
                    { "MeetingLink", request.MeetingLink },
                    { "ProcessedBy", "System" }
                };

                var dt = await _gf.GetDataTableFromStoredProcAsync("USP_Interview_Schedule", parameters);
                if (dt != null && dt.Rows.Count > 0)
                {
                    var status = Convert.ToInt32(dt.Rows[0]["ResultStatus"]);
                    var message = dt.Rows[0]["ResultMessage"].ToString();
                    return new ApiResponseModel<string> { Success = status == 200, Message = message, StatusCode = status, Data = "" };
                }

                return new ApiResponseModel<string> { Success = false, Message = "Failed to schedule", StatusCode = 500 };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<string> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }
    }
}
