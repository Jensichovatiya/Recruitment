using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class StageService : IStageService
    {
        private readonly GeneralFunctions _gf;

        public StageService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        #region Stage

        public async Task<ApiResponseModel<List<StageResponse>>> GetAllStages()
        {
            try
            {
                string query = "EXEC USP_GetAllStages";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<StageResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<StageResponse> list = new List<StageResponse>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<StageResponse>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<StageResponse>>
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
                return new ApiResponseModel<List<StageResponse>> { Success = false, Message = "Error fetching stages", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<StageResponse>>> GetStagesByPipelineId(long pipelineId)
        {
            try
            {
                string query = $"EXEC USP_Stage_GetByPipelineId @PipelineId='{pipelineId}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<List<StageResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                int statusCode = 200;
                string message = "Stages fetched successfully";
                List<StageResponse> list = new List<StageResponse>();

                // Check if Table 0 is a status table (common pattern in this project)
                if (ds.Tables[0].Columns.Contains("ResultStatus"))
                {
                    var row = ds.Tables[0].Rows[0];
                    statusCode = Convert.ToInt32(row["ResultStatus"]);
                    message = row["ResultMessage"]?.ToString() ?? "";

                    if (statusCode == 200 && ds.Tables.Count > 1)
                    {
                        list = DataRowToObject.CreateListFromTable<StageResponse>(ds.Tables[1]);
                    }
                }
                else
                {
                    // If Table 0 is not status, it might be the data itself
                    list = DataRowToObject.CreateListFromTable<StageResponse>(ds.Tables[0]);
                }

                return new ApiResponseModel<List<StageResponse>>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list,
                    TotalRecords = list.Count
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<StageResponse>> { Success = false, Message = "Error fetching pipeline stages", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<StageResponse>> GetStageById(long stageId)
        {
            try
            {
                string query = $"EXEC USP_GetStageById @Id='{stageId}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<StageResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                StageResponse details = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<StageResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<StageResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<StageResponse> { Success = false, Message = "Error fetching stage record", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> AddEditStage(StageRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditStage @JsonData=N'{json.Replace("'", "''")}'";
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
                    data = DataRowToObject.CreateItemFromRow<StageResponse>(ds.Tables[1].Rows[0]);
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
                return new ApiResponseModel<object> { Success = false, Message = "Error saving stage", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteStage(long stageId)
        {
            try
            {
                string query = $"EXEC USP_DeleteStage @Id='{stageId}'";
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
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting stage", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        #endregion
    }
}
