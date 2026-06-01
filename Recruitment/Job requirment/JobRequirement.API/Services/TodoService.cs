using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using Dapper;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class TodoService : ITodoService
    {
        private readonly GeneralFunctions _gf;

        public TodoService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        #region Todo

        public async Task<ApiResponseModel<List<TodoResponse>>> GetAllTodos()
        {
            try
            {
                string query = "EXEC Usp_GetAllTodos";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<TodoResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<TodoResponse> list = new List<TodoResponse>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<TodoResponse>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<TodoResponse>>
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
                return new ApiResponseModel<List<TodoResponse>> { Success = false, Message = "Error fetching todos", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<TodoResponse>> GetTodoById(long todoId)
        {
            try
            {
                string query = $"EXEC USP_GetTodoById @Id='{todoId}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<TodoResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                TodoResponse details = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<TodoResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<TodoResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<TodoResponse> { Success = false, Message = "Error fetching todo record", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> AddEditTodo(TodoRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditTodo @JsonData=N'{json.Replace("'", "''")}'";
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
                    data = DataRowToObject.CreateItemFromRow<TodoResponse>(ds.Tables[1].Rows[0]);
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
                return new ApiResponseModel<object> { Success = false, Message = "Error saving todo", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteTodo(long todoId)
        {
            try
            {
                string query = $"EXEC USP_DeleteTodo @Id='{todoId}'";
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
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting todo", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<TodoLookupsDto>> GetTodoLookups()
        {
            try
            {
                string query = "EXEC usp_GetTodoLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<TodoLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var lookups = new TodoLookupsDto
                {
                    RepeatTypes = new List<LookupItemDto>(),
                    Priorities = new List<LookupItemDto>(),
                    Jobs = new List<LookupItemDto>(),
                    Candidates = new List<LookupItemDto>()
                };

                if (statusCode == 200)
                {
                    if (ds.Tables.Count > 1) lookups.RepeatTypes = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]);
                    if (ds.Tables.Count > 2) lookups.Priorities = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]);
                    if (ds.Tables.Count > 3) lookups.Jobs = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]);
                    if (ds.Tables.Count > 4) lookups.Candidates = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[4]);
                }

                return new ApiResponseModel<TodoLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<TodoLookupsDto> { Success = false, Message = "Error fetching todo lookups", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion
    }
}
