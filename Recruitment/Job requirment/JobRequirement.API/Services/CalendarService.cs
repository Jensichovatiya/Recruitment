using System.Data;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class CalendarService : ICalendarService
    {
        private readonly GeneralFunctions _gf;

        public CalendarService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<List<CalendarEventDto>>> GetCalendarEventsAsync(DateTime startDate, DateTime endDate, string categories = null)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "StartDate", startDate },
                    { "EndDate", endDate },
                    { "Categories", categories ?? (object)DBNull.Value }
                };
                
                DataSet ds = await _gf.GetDataSetFromParamsAsync("usp_GetCalendarEvents", parameters);
                
                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<List<CalendarEventDto>>
                    {
                        Success = false,
                        Message = "No response from database",
                        Data = new List<CalendarEventDto>(),
                        StatusCode = 500
                    };
                }

                // Table 0: Status (ResultStatus, ResultMessage)
                int statusCode = 200;
                string message = "Events fetched successfully";

                if (ds.Tables[0].Rows.Count > 0)
                {
                    var statusRow = ds.Tables[0].Rows[0];
                    statusCode = statusRow.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(statusRow["ResultStatus"]) : 200;
                    message = statusRow.Table.Columns.Contains("ResultMessage") ? statusRow["ResultMessage"].ToString() : message;
                }

                if (statusCode != 200)
                {
                    return new ApiResponseModel<List<CalendarEventDto>>
                    {
                        Success = false,
                        Message = message,
                        Data = new List<CalendarEventDto>(),
                        StatusCode = statusCode
                    };
                }

                var events = new List<CalendarEventDto>();
                if (ds.Tables.Count > 1)
                {
                    // Manually map because of naming differences in SP and DTO
                    foreach (DataRow dr in ds.Tables[1].Rows)
                    {
                        events.Add(new CalendarEventDto
                        {
                            Id = dr["Id"].ToString(),
                            Title = dr["EventTitle"].ToString(),
                            StartDateTime = Convert.ToDateTime(dr["StartTime"]),
                            EndDateTime = dr["EndTime"] != DBNull.Value ? (DateTime?)Convert.ToDateTime(dr["EndTime"]) : null,
                            CategoryType = dr["Category"].ToString(),
                            ColorCode = dr["Color"].ToString(),
                            Description = dr["Description"]?.ToString(),
                            AllDay = dr["AllDay"] != DBNull.Value && Convert.ToBoolean(dr["AllDay"]),
                            CandidateId = dr.Table.Columns.Contains("CandidateId") && dr["CandidateId"] != DBNull.Value ? Convert.ToInt64(dr["CandidateId"]) : (long?)null,
                            JobId = dr.Table.Columns.Contains("JobId") && dr["JobId"] != DBNull.Value ? Convert.ToInt64(dr["JobId"]) : (long?)null
                        });
                    }
                }

                return new ApiResponseModel<List<CalendarEventDto>>
                {
                    Success = true,
                    Message = message,
                    Data = events,
                    StatusCode = 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CalendarEventDto>> { Success = false, Message = "Error fetching calendar events", Errors = new List<string> { ex.Message }, Data = new List<CalendarEventDto>(), StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<EventCategoryDto>>> GetEventCategoriesAsync()
        {
            try
            {
                DataSet ds = await _gf.GetDataSetFromParamsAsync("usp_GetEventCategories", null);
                if (ds == null || ds.Tables.Count == 0) return new ApiResponseModel<List<EventCategoryDto>> { Success = false, Message = "No categories found", StatusCode = 404 };

                var categories = DataRowToObject.CreateListFromTable<EventCategoryDto>(ds.Tables[0]);
                return new ApiResponseModel<List<EventCategoryDto>> { Success = true, Data = categories, StatusCode = 200 };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<EventCategoryDto>> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> SaveEventAsync(SaveEventRequest request)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "Category", request.Category },
                    { "Title", request.Title },
                    { "StartDateTime", request.StartDateTime },
                    { "EndDateTime", request.EndDateTime },
                    { "Description", request.Description ?? (object)DBNull.Value },
                    { "AllDay", request.AllDay },
                    { "CandidateId", request.CandidateId ?? (object)DBNull.Value },
                    { "JobId", request.JobId ?? (object)DBNull.Value }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("usp_SaveCalendarEvent", parameters);
                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    int statusCode = Convert.ToInt32(ds.Tables[0].Rows[0]["StatusCode"]);
                    return new ApiResponseModel<bool> { Success = statusCode == 200, Message = ds.Tables[0].Rows[0]["Message"].ToString(), Data = statusCode == 200, StatusCode = statusCode };
                }
                return new ApiResponseModel<bool> { Success = false, Message = "Failed to save event", StatusCode = 500 };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> UpdateEventAsync(string id, SaveEventRequest request)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "FullId", id },
                    { "Title", request.Title },
                    { "StartDateTime", request.StartDateTime },
                    { "EndDateTime", request.EndDateTime },
                    { "Description", request.Description ?? (object)DBNull.Value },
                    { "AllDay", request.AllDay },
                    { "CandidateId", request.CandidateId ?? (object)DBNull.Value },
                    { "JobId", request.JobId ?? (object)DBNull.Value }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("usp_UpdateCalendarEvent", parameters);
                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    int statusCode = Convert.ToInt32(ds.Tables[0].Rows[0]["StatusCode"]);
                    return new ApiResponseModel<bool> { Success = statusCode == 200, Message = ds.Tables[0].Rows[0]["Message"].ToString(), Data = statusCode == 200, StatusCode = statusCode };
                }
                return new ApiResponseModel<bool> { Success = false, Message = "Failed to update event", StatusCode = 500 };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }
    }
}
