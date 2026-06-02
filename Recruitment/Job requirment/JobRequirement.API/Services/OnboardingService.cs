using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class OnboardingService : IOnboardingService
    {
        private readonly GeneralFunctions _gf;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public OnboardingService(GeneralFunctions gf, IHttpContextAccessor httpContextAccessor)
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

        #region Onboarding

        public async Task<ApiResponseModel<List<OnboardingResponse>>> GetAllOnboardings()
        {
            try
            {
                string query = "EXEC Usp_GetAllOnboardings";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<OnboardingResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<OnboardingResponse> list = new List<OnboardingResponse>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<OnboardingResponse>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<OnboardingResponse>>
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
                return new ApiResponseModel<List<OnboardingResponse>> { Success = false, Message = "Error fetching onboardings", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<OnboardingResponse>> GetOnboardingById(long onboardingId)
        {
            try
            {
                string query = $"EXEC Usp_GetOnboardingById @Id='{onboardingId}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<OnboardingResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                OnboardingResponse details = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<OnboardingResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<OnboardingResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<OnboardingResponse> { Success = false, Message = "Error fetching onboarding", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> AddEditOnboarding(OnboardingRequest request)
        {
            try
            {
                if (string.IsNullOrEmpty(request.UserActionBy)) request.UserActionBy = GetCurrentUserSessionId();
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditOnboarding @JsonData=N'{json.Replace("'", "''")}'";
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
                    data = DataRowToObject.CreateItemFromRow<OnboardingResponse>(ds.Tables[1].Rows[0]);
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
                return new ApiResponseModel<object> { Success = false, Message = "Error saving onboarding", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteOnboarding(long onboardingId)
        {
            try
            {
                string query = $"EXEC Usp_DeleteOnboarding @Id='{onboardingId}'";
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
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting onboarding", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<OnboardingLookupsDto>> GetOnboardingLookups()
        {
            try
            {
                string query = "EXEC usp_GetOnboardingLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<OnboardingLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var lookups = new OnboardingLookupsDto();
                if (statusCode == 200)
                {
                    if (ds.Tables.Count > 1) lookups.RepeatTypes = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]);
                    if (ds.Tables.Count > 2) lookups.NewHires = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]);
                    if (ds.Tables.Count > 3) lookups.Departments = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]);
                    if (ds.Tables.Count > 4) lookups.Candidates = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[4]);
                    if (ds.Tables.Count > 5) lookups.JobPositions = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[5]);
                }

                return new ApiResponseModel<OnboardingLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<OnboardingLookupsDto> { Success = false, Message = "Error fetching lookups", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion
    }
}
