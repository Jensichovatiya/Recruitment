using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class CareersSettingsService : ICareersSettingsService
    {
        private readonly GeneralFunctions _gf;

        public CareersSettingsService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<List<CareersSettingsResponse>>> GetCareersSettings()
        {
            try
            {
                string query = "EXEC Usp_GetCareersSettings";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<CareersSettingsResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<CareersSettingsResponse> list = new List<CareersSettingsResponse>();

                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<CareersSettingsResponse>(ds.Tables[1]);
                    foreach (var item in list)
                    {
                        if (item.AdditionalSettings != null && item.AdditionalSettings is string s && !string.IsNullOrEmpty(s))
                        {
                            try { item.AdditionalSettings = JsonConvert.DeserializeObject<object>(s); } catch { }
                        }
                    }
                }

                return new ApiResponseModel<List<CareersSettingsResponse>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CareersSettingsResponse>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<CareersSettingsResponse>> GetCareersSettingsById(long settingsId)
        {
            try
            {
                string query = $"EXEC Usp_GetCareersSettingsById @SettingsId={settingsId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<CareersSettingsResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                CareersSettingsResponse details = null;

                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<CareersSettingsResponse>(ds.Tables[1].Rows[0]);
                    if (details?.AdditionalSettings != null && details.AdditionalSettings is string s && !string.IsNullOrEmpty(s))
                    {
                        try { details.AdditionalSettings = JsonConvert.DeserializeObject<object>(s); } catch { }
                    }
                }

                return new ApiResponseModel<CareersSettingsResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CareersSettingsResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<CareersSettingsResponse>> AddCareersSettings(CareersSettingsRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC Usp_AddEditCareersSettings @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<CareersSettingsResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                CareersSettingsResponse data = null;

                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    data = DataRowToObject.CreateItemFromRow<CareersSettingsResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<CareersSettingsResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CareersSettingsResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteCareersSettings(long settingsId)
        {
            try
            {
                string query = $"EXEC Usp_DeleteCareersSettings @SettingsId={settingsId}";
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
                return new ApiResponseModel<bool> { Success = false, Message = "Error", Data = false, Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<CareerSiteLookupsDto>> GetCareerSiteLookups()
        {
            try
            {
                string query = "EXEC usp_GetCareerSiteLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<CareerSiteLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var lookups = new CareerSiteLookupsDto();

                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    lookups.HeaderLayouts = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]);
                    
                    if (ds.Tables.Count > 2)
                    {
                        lookups.LayoutStyles = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]);
                    }
                }

                return new ApiResponseModel<CareerSiteLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CareerSiteLookupsDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
    }
}
