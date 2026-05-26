using System;
using System.Collections.Generic;
using System.Data;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class AnalyticsService : IAnalyticsService
    {
        private readonly GeneralFunctions _gf;

        public AnalyticsService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<AnalyticsResponse>> GetAnalytics(int tutorId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "TutorID", tutorId } };
                return await _gf.ExecuteReaderAndParseAsync<AnalyticsResponse>("USP_Analytics_GetAll", parameters);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<AnalyticsResponse> { Success = false, Message = "Error fetching analytics", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<TutorDashboardResponse>> GetTutorDashboard(int tutorId)
        {
            try
            {
                string query = $"EXEC USP_Tutor_GetDashboardData @TutorID={tutorId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                var response = new TutorDashboardResponse();

                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    // Table 0: Summary Stats
                    var statsList = DataRowToObject.CreateListFromTable<TutorStats>(ds.Tables[0]);
                    if (statsList != null && statsList.Count > 0)
                    {
                        response.Stats = statsList[0];
                    }

                    // Table 1: Top Performing Courses
                    if (ds.Tables.Count > 1)
                    {
                        response.TopCourses = DataRowToObject.CreateListFromTable<TopCourseItem>(ds.Tables[1]);
                    }

                    // Table 2: Recent Reviews
                    if (ds.Tables.Count > 2)
                    {
                        response.RecentReviews = DataRowToObject.CreateListFromTable<RecentReviewItem>(ds.Tables[2]);
                    }

                    // Table 3: Student Questions
                    if (ds.Tables.Count > 3)
                    {
                        response.Questions = DataRowToObject.CreateListFromTable<StudentQuestionItem>(ds.Tables[3]);
                    }
                }

                return new ApiResponseModel<TutorDashboardResponse>
                {
                    Success = true,
                    Message = "Dashboard data fetched successfully",
                    StatusCode = 200,
                    Data = response
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<TutorDashboardResponse>
                {
                    Success = false,
                    Message = "Error fetching dashboard data",
                    Errors = new List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }
    }
}
