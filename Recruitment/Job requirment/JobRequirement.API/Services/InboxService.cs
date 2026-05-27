using System.Data;
using Dapper;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using Newtonsoft.Json;

namespace JobRequirement.API.Services
{
    public class InboxService : IInboxService
    {
        private readonly GeneralFunctions _gf;

        public InboxService(GeneralFunctions gf)
        {
            _gf = gf;
        }
        #region Inbox

        public async Task<ApiResponseModel<InboxResponseDto>> GetInboxAsync(string categoryFilter = null, DateTime? startDate = null, DateTime? endDate = null, string search = null)
        {
            try
            {
                // FORCE category to 'All' if null to match SP logic
                string cat = string.IsNullOrEmpty(categoryFilter) ? "All" : categoryFilter;
                string sDate = startDate.HasValue ? $"'{startDate.Value:yyyy-MM-dd}'" : "NULL";
                string eDate = endDate.HasValue ? $"'{endDate.Value:yyyy-MM-dd}'" : "NULL";
                string query = $"EXEC usp_GetInboxActivityFeed @CategoryFilter=N'{cat.Replace("'", "''")}', @StartDate={sDate}, @EndDate={eDate}, @Search=N'{(search ?? "").Replace("'", "''")}'";
                
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<InboxResponseDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var statusTable = ds.Tables[0];
                int statusCode = Convert.ToInt32(statusTable.Rows[0]["ResultStatus"]);
                string message = statusTable.Rows[0]["ResultMessage"]?.ToString() ?? "";

                if (statusCode != 200)
                {
                    return new ApiResponseModel<InboxResponseDto> { Success = false, Message = message, StatusCode = statusCode };
                }

                InboxResponseDto data = new InboxResponseDto();
                data.Activities = new List<InboxActivityDto>();

                // Table 1: Counters
                if (ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    DataTable dtCounters = ds.Tables[1];
                    data.Counters = new InboxCountersDto {
                        Unread = Convert.ToInt32(dtCounters.Rows[0]["Unread"]),
                        Applications = Convert.ToInt32(dtCounters.Rows[0]["Applications"]),
                        Interviews = Convert.ToInt32(dtCounters.Rows[0]["Interviews"]),
                        Meetings = Convert.ToInt32(dtCounters.Rows[0]["Meetings"])
                    };
                }

                // Table 2: Activities
                if (ds.Tables.Count > 2 && ds.Tables[2].Rows.Count > 0)
                {
                    DataTable dt = ds.Tables[2];
                    foreach (DataRow dr in dt.Rows)
                    {
                        try {
                            var activity = new InboxActivityDto();
                            activity.UniqueKey = dr.Table.Columns.Contains("UniqueKey") ? dr["UniqueKey"]?.ToString() : "";
                            activity.Id = Convert.ToInt64(dr["Id"]);
                            activity.Category = dr["Category"]?.ToString() ?? "";
                            activity.Message = dr["Message"]?.ToString() ?? "";
                            activity.UserName = dr["UserName"]?.ToString() ?? "";
                            activity.BadgeType = dr["BadgeType"]?.ToString() ?? "";
                            activity.CandidateName = dr["CandidateName"]?.ToString() ?? "";
                            activity.Time = dr["Time"] != DBNull.Value ? Convert.ToDateTime(dr["Time"]) : DateTime.Now;
                            
                            // Robust Bit/Bool conversion
                            activity.IsRead = dr["IsRead"] != DBNull.Value && (dr["IsRead"].ToString() == "1" || dr["IsRead"].ToString().ToLower() == "true");
                            activity.IsStarred = dr["IsStarred"] != DBNull.Value && (dr["IsStarred"].ToString() == "1" || dr["IsStarred"].ToString().ToLower() == "true");
                            activity.IsReminder = dr["IsReminder"] != DBNull.Value && (dr["IsReminder"].ToString() == "1" || dr["IsReminder"].ToString().ToLower() == "true");
                            
                            if (dt.Columns.Contains("CandidateId") && dr["CandidateId"] != DBNull.Value)
                                activity.CandidateId = Convert.ToInt64(dr["CandidateId"]);
                            if (dt.Columns.Contains("ApplicationId") && dr["ApplicationId"] != DBNull.Value)
                                activity.ApplicationId = Convert.ToInt64(dr["ApplicationId"]);
                            if (dt.Columns.Contains("StartTime") && dr["StartTime"] != DBNull.Value)
                                activity.StartTime = Convert.ToDateTime(dr["StartTime"]);
                            if (dt.Columns.Contains("EndTime") && dr["EndTime"] != DBNull.Value)
                                activity.EndTime = Convert.ToDateTime(dr["EndTime"]);

                            data.Activities.Add(activity);
                        } catch (Exception ex) { 
                             System.Diagnostics.Debug.WriteLine("Row mapping error: " + ex.Message);
                        }
                    }
                }

                return new ApiResponseModel<InboxResponseDto>
                {
                    Success = true,
                    Message = message,
                    StatusCode = 200,
                    Data = data,
                    TotalRecords = data.Activities?.Count ?? 0
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<InboxResponseDto> { Success = false, Message = "Error fetching inbox: " + ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> MarkAllAsReadAsync(string categoryFilter = null, string userActionBy = null)
        {
            try
            {
                string json = JsonConvert.SerializeObject(new { categoryFilter = categoryFilter, userActionBy = userActionBy ?? "System" });
                string query = $"EXEC USP_MarkAllInboxAsRead @JsonData=N'{json.Replace("'", "''")}'";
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
                return new ApiResponseModel<bool> { Success = false, Message = "Error marking as read", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        #endregion
    }
}
