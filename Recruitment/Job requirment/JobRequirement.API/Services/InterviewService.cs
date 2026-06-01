using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using Microsoft.AspNetCore.Http;

namespace JobRequirement.API.Services
{
    public class InterviewService : IInterviewService
    {
        private readonly GeneralFunctions _gf;

        public InterviewService(GeneralFunctions gf)
        {
            _gf = gf;
        }
        #region interview

        public async Task<ApiResponseModel<List<InterviewResponse>>> GetAllInterviews()
        {
            try
            {
                string query = "EXEC USP_GetAllInterviews";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<InterviewResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int totalRecords = row.Table.Columns.Contains("TotalRecords") && row["TotalRecords"] != DBNull.Value ? Convert.ToInt32(row["TotalRecords"]) : 0;

                List<InterviewResponse> list = new List<InterviewResponse>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<InterviewResponse>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<InterviewResponse>>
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
                return new ApiResponseModel<List<InterviewResponse>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<InterviewResponse>> GetInterviewById(string id)
        {
            try
            {
                string query;
                if (Guid.TryParse(id, out Guid parsedGuid))
                {
                    query = $"EXEC USP_GetInterviewById @Guid='{parsedGuid}'";
                }
                else
                {
                    if (long.TryParse(id, out long numericId))
                    {
                        var dt = await _gf.GetDataTableFromQueryAsync($"SELECT CAST(Guid AS NVARCHAR(36)) AS GuidStr FROM Tracket_Master_Interview WHERE InterviewId = {numericId}");
                        if (dt != null && dt.Rows.Count > 0 && Guid.TryParse(dt.Rows[0]["GuidStr"]?.ToString(), out Guid resolvedGuid))
                        {
                            query = $"EXEC USP_GetInterviewById @Guid='{resolvedGuid}'";
                        }
                        else
                        {
                            return new ApiResponseModel<InterviewResponse> { Success = false, Message = "Interview not found", StatusCode = 404 };
                        }
                    }
                    else
                    {
                        return new ApiResponseModel<InterviewResponse> { Success = false, Message = "Invalid ID format", StatusCode = 400 };
                    }
                }
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<InterviewResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                InterviewResponse details = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    var list = DataRowToObject.CreateListFromTable<InterviewResponse>(ds.Tables[1]);
                    details = list.FirstOrDefault();
                    if (details != null)
                    {
                        details.RepeatTypes = ds.Tables.Count > 2 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]) : new List<LookupItemDto>();
                        details.Locations = ds.Tables.Count > 3 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]) : new List<LookupItemDto>();
                        details.Candidates = ds.Tables.Count > 4 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[4]) : new List<LookupItemDto>();
                        details.Jobs = ds.Tables.Count > 5 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[5]) : new List<LookupItemDto>();
                    }
                }

                return new ApiResponseModel<InterviewResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<InterviewResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<InterviewResponse>> AddEditInterview(InterviewRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditInterview @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<InterviewResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                InterviewResponse data = null;
                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    data = DataRowToObject.CreateItemFromRow<InterviewResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<InterviewResponse>
                {
                    Success = (statusCode == 200 || statusCode == 201),
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<InterviewResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteInterview(long interviewId)
        {
            try
            {
                string query = $"EXEC USP_DeleteInterview @InterviewId={interviewId}";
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

        public async Task<ApiResponseModel<InterviewLookupsDto>> GetInterviewLookups()
        {
            try
            {
                string query = "EXEC usp_GetInterviewLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<InterviewLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                InterviewLookupsDto lookups = new InterviewLookupsDto();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    lookups.RepeatTypes = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]);
                    lookups.Locations = ds.Tables.Count > 2 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]) : new List<LookupItemDto>();
                    lookups.Candidates = ds.Tables.Count > 3 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]) : new List<LookupItemDto>();
                    lookups.Jobs = ds.Tables.Count > 4 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[4]) : new List<LookupItemDto>();
                    lookups.Interviewers = ds.Tables.Count > 5 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[5]) : new List<LookupItemDto>();
                }

                return new ApiResponseModel<InterviewLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<InterviewLookupsDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion
    }
}
