using System.Data;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using Dapper;

namespace JobRequirement.API.Services
{
    public class DeadlineService : IDeadlineService
    {
        private readonly GeneralFunctions _gf;

        public DeadlineService(GeneralFunctions gf)
        {
            _gf = gf;
        }
        #region Deadline
        public async Task<ApiResponseModel<List<DeadlineResponse>>> GetAllDeadlines()
        {
            try
            {
                string query = "EXEC USP_GetAllDeadlines";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<DeadlineResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<DeadlineResponse> list = new List<DeadlineResponse>();

                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<DeadlineResponse>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<DeadlineResponse>>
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
                return new ApiResponseModel<List<DeadlineResponse>> { Success = false, Message = "Error fetching deadlines", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<DeadlineResponse>> GetDeadlineById(long deadlineId)
        {
            try
            {
                string query = $"EXEC USP_GetDeadlineById @DeadlineId={deadlineId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<DeadlineResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                DeadlineResponse details = null;

                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<DeadlineResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<DeadlineResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DeadlineResponse> { Success = false, Message = "Error fetching deadline", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<DeadlineResponse>> AddEditDeadline(DeadlineRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditDeadline @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<DeadlineResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                DeadlineResponse data = null;

                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    data = DataRowToObject.CreateItemFromRow<DeadlineResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<DeadlineResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DeadlineResponse> { Success = false, Message = "Error saving deadline", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteDeadline(long deadlineId)
        {
            try
            {
                string query = $"EXEC USP_DeleteDeadline @DeadlineId={deadlineId}";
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
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting deadline", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<DeadlineLookupsDto>> GetDeadlineLookups()
        {
            try
            {
                string query = "EXEC usp_GetDeadlineLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<DeadlineLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var lookups = new DeadlineLookupsDto();

                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    lookups.RepeatTypes = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]);
                    
                    if (ds.Tables.Count > 2)
                    {
                        lookups.RelatedToOptions = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]);
                    }
                    
                    if (ds.Tables.Count > 3)
                    {
                        lookups.Candidates = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]);
                    }
                }

                return new ApiResponseModel<DeadlineLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DeadlineLookupsDto> { Success = false, Message = "Error fetching lookups", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion
    }
}