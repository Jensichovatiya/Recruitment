using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class MeetingService : IMeetingService
    {
        private readonly GeneralFunctions _gf;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public MeetingService(GeneralFunctions gf, IHttpContextAccessor httpContextAccessor)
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
        #region meeting
        public async Task<ApiResponseModel<List<MeetingResponse>>> GetAllMeetings()
        {
            try
            {
                string query = "EXEC Usp_GetAllMeetings";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<MeetingResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<MeetingResponse> list = new List<MeetingResponse>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<MeetingResponse>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<MeetingResponse>>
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
                return new ApiResponseModel<List<MeetingResponse>> { Success = false, Message = "Error fetching meetings", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<MeetingResponse>> GetMeetingById(long meetingId)
        {
            try
            {
                string query = $"EXEC USP_GetMeetingById @Id='{meetingId}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<MeetingResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                MeetingResponse details = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<MeetingResponse>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<MeetingResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<MeetingResponse> { Success = false, Message = "Error fetching meeting", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> AddEditMeeting(MeetingRequest request)
        {
            try
            {
                if (string.IsNullOrEmpty(request.UserActionBy)) request.UserActionBy = GetCurrentUserSessionId();
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC Usp_AddEditMeeting @JsonData=N'{json.Replace("'", "''")}'";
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
                    data = DataRowToObject.CreateItemFromRow<MeetingResponse>(ds.Tables[1].Rows[0]);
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
                return new ApiResponseModel<object> { Success = false, Message = "Error saving meeting", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteMeeting(long meetingId)
        {
            try
            {
                string query = $"EXEC Usp_DeleteMeeting @Id='{meetingId}'";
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
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting meeting", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<MeetingLookupsDto>> GetMeetingLookups()
        {
            try
            {
                string query = "EXEC usp_GetMeetingLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<MeetingLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var lookups = new MeetingLookupsDto
                {
                    RepeatTypes = new List<LookupItemDto>(),
                    Candidates = new List<LookupItemDto>(),
                    JobPositions = new List<LookupItemDto>()
                };
                if (statusCode == 200)
                {
                    if (ds.Tables.Count > 1) lookups.RepeatTypes = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]);
                    if (ds.Tables.Count > 2) lookups.Candidates = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]);
                    if (ds.Tables.Count > 3) lookups.JobPositions = DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]);
                }

                return new ApiResponseModel<MeetingLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<MeetingLookupsDto> { Success = false, Message = "Error fetching lookups", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
        #endregion
    }
}
