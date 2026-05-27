using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class LocationService : ILocationService
    {
        private readonly GeneralFunctions _gf;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public LocationService(GeneralFunctions gf, IHttpContextAccessor httpContextAccessor)
        {
            _gf = gf;
            _httpContextAccessor = httpContextAccessor;
        }
        #region Location
        public async Task<ApiResponseModel<object>> AddEditLocation(LocationRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditLocation @JsonData=N'{json.Replace("'", "''")}'";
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
                    data = DataRowToObject.CreateItemFromRow<LocationResponse>(ds.Tables[1].Rows[0]);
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
                return new ApiResponseModel<object> { Success = false, Message = "Error saving location", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> GetLocationById(string id)
        {
            try
            {
                string query = $"EXEC USP_Location_GetById @Id='{id}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<object> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                object data = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    data = DataRowToObject.CreateItemFromRow<LocationResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<object>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object> { Success = false, Message = "Error fetching location", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<LocationResponse>>> GetAllLocations()
        {
            try
            {
                string query = "EXEC USP_Location_GetAll";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<LocationResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<LocationResponse> list = new List<LocationResponse>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<LocationResponse>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<LocationResponse>>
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
                return new ApiResponseModel<List<LocationResponse>> { Success = false, Message = "Error fetching locations", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteLocation(string id)
        {
            try
            {
                string query = $"EXEC USP_Location_Delete @Id='{id}'";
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
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting location", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<LocationLookupsDto>> GetLocationLookups()
        {
            try
            {
                string query = "EXEC usp_GetLocationLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<LocationLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var lookups = new LocationLookupsDto();
                if (statusCode == 200 && ds.Tables.Count > 2)
                {
                    lookups.LocationTypes = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]);
                    lookups.Timezones = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]);
                }

                return new ApiResponseModel<LocationLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<LocationLookupsDto> { Success = false, Message = "Error fetching lookups", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<LocationsDirectoryResponseDto>> GetLocationsDirectory()
        {
            try
            {
                string query = "EXEC USP_GetLocationsDirectory";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<LocationsDirectoryResponseDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var response = new LocationsDirectoryResponseDto { Summary = new LocationSummaryDto(), Data = new List<LocationDirectoryDto>() };
                
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    response.Summary = DataRowToObject.CreateItemFromRow<LocationSummaryDto>(ds.Tables[1].Rows[0]);
                    
                    if (ds.Tables.Count > 2)
                    {
                        response.Data = DataRowToObject.CreateListFromTable<LocationDirectoryDto>(ds.Tables[2]);
                    }
                }

                return new ApiResponseModel<LocationsDirectoryResponseDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = response
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<LocationsDirectoryResponseDto> { Success = false, Message = "Error fetching directory", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion
    }
}
