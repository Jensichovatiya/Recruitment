using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using Dapper;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class AppointmentService : IAppointmentService
    {
        private readonly GeneralFunctions _gf;

        public AppointmentService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        #region Appointment
        public async Task<ApiResponseModel<List<AppointmentResponse>>> GetAllAppointments()
        {
            try
            {
                string query = "EXEC USP_GetAllAppointments";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<AppointmentResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int totalRecords = row.Table.Columns.Contains("TotalRecords") && row["TotalRecords"] != DBNull.Value ? Convert.ToInt32(row["TotalRecords"]) : 0;

                List<AppointmentResponse> list = new List<AppointmentResponse>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<AppointmentResponse>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<AppointmentResponse>>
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
                return new ApiResponseModel<List<AppointmentResponse>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<AppointmentResponse>> GetAppointmentById(string id)
        {
            try
            {
                string query = $"EXEC USP_GetAppointmentById @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<AppointmentResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                AppointmentResponse details = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    var list = DataRowToObject.CreateListFromTable<AppointmentResponse>(ds.Tables[1]);
                    details = list.FirstOrDefault();
                }

                return new ApiResponseModel<AppointmentResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AppointmentResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<AppointmentResponse>> AddEditAppointment(AppointmentRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditAppointment @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<AppointmentResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                AppointmentResponse data = null;
                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1)
                {
                    var details = DataRowToObject.CreateListFromTable<AppointmentResponse>(ds.Tables[1]);
                    data = details.FirstOrDefault();
                }

                return new ApiResponseModel<AppointmentResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AppointmentResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteAppointment(long appointmentId)
        {
            try
            {
                string query = $"EXEC USP_DeleteAppointment @AppointmentId={appointmentId}";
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

        public async Task<ApiResponseModel<AppointmentLookupsDto>> GetAppointmentLookups()
        {
            try
            {
                string query = "EXEC usp_GetAppointmentLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<AppointmentLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                AppointmentLookupsDto lookups = new AppointmentLookupsDto();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    lookups.RepeatTypes = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]);
                    lookups.Locations = ds.Tables.Count > 2 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]) : new List<LookupItemDto>();
                    lookups.Candidates = ds.Tables.Count > 3 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]) : new List<LookupItemDto>();
                    lookups.JobPositions = ds.Tables.Count > 4 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[4]) : new List<LookupItemDto>();
                }

                return new ApiResponseModel<AppointmentLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AppointmentLookupsDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion
    }
}
