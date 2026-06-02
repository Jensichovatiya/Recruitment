using Newtonsoft.Json;
using System.Data;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class TutorService : ITutorService
    {
        private readonly GeneralFunctions _gf;

        public TutorService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<TutorApplicationResponse>> AddEditTutorApplication(TutorApplicationRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_TutorApplication_Upsert @JsonData=N'{json.Replace("'", "''")}'";

                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<TutorApplicationResponse> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int tutorId = row.Table.Columns.Contains("TutorID") && row["TutorID"] != DBNull.Value
                    ? Convert.ToInt32(row["TutorID"]) : 0;

                TutorApplication? detail = null;
                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                    detail = DataRowToObject.CreateListFromTable<TutorApplication>(ds.Tables[1]).FirstOrDefault();

                return new ApiResponseModel<TutorApplicationResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = new TutorApplicationResponse
                    {
                        ResultStatus = statusCode,
                        ResultMessage = message,
                        TutorID = tutorId,
                        TutorApplicationDetail = detail
                    }
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<TutorApplicationResponse> { Success = false, Message = "Error saving tutor application", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<TutorApplication>>> GetAllTutorApplications()
        {
            try
            {
                DataSet ds = await _gf.GetDataSetFromQueryAsync("EXEC USP_TutorApplication_GetAll");

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<List<TutorApplication>> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<TutorApplication> list = new List<TutorApplication>();

                if (statusCode == 200 && ds.Tables.Count > 1)
                    list = DataRowToObject.CreateListFromTable<TutorApplication>(ds.Tables[1]);

                return new ApiResponseModel<List<TutorApplication>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<TutorApplication>> { Success = false, Message = "Error fetching tutor applications", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<TutorApplication>> GetTutorApplicationById(string id)
        {
            try
            {
                string query = $"EXEC USP_TutorApplication_GetById @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<TutorApplication> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                TutorApplication? detail = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                    detail = DataRowToObject.CreateListFromTable<TutorApplication>(ds.Tables[1]).FirstOrDefault();

                return new ApiResponseModel<TutorApplication>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = detail
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<TutorApplication> { Success = false, Message = "Error fetching tutor application", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteTutorApplication(string id)
        {
            try
            {
                string query = $"EXEC USP_TutorApplication_Delete @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", Data = false, StatusCode = 500 };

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
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting tutor application", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }
    }
}
