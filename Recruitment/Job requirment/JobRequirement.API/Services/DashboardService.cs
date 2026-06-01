using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class DashboardService : IDashboardService
    {
        private readonly GeneralFunctions _gf;

        public DashboardService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<DashboardResponseDto>> GetDashboardDataAsync()
        {
            try
            {
                string query = $"EXEC usp_GetDashboardMetricsByDate";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<DashboardResponseDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                DashboardResponseDto data = null;

                if (statusCode == 200 && ds.Tables.Count > 6)
                {
                    data = new DashboardResponseDto
                    {
                        Stats = DataRowToObject.CreateItemFromRow<DashboardStatsDto>(ds.Tables[1].Rows[0]),
                        Charts = new DashboardChartsDto
                        {
                            HiringTrend = DataRowToObject.CreateListFromTable<HiringTrendDto>(ds.Tables[2]),
                            OpeningsByDepartment = DataRowToObject.CreateListFromTable<DepartmentOpeningsDto>(ds.Tables[3]),
                            CandidateSources = DataRowToObject.CreateListFromTable<CandidateSourceDto>(ds.Tables[6])
                        },
                        Tables = new DashboardTablesDto
                        {
                            RecentApplications = DataRowToObject.CreateListFromTable<RecentApplicationDto>(ds.Tables[4]),
                            TopRecruiters = DataRowToObject.CreateListFromTable<TopRecruiterDto>(ds.Tables[5])
                        }
                    };
                }

                return new ApiResponseModel<DashboardResponseDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    Data = data,
                    StatusCode = statusCode
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DashboardResponseDto> { Success = false, Message = "Error fetching dashboard data", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<DashboardMetricsDto>> GetDashboardMetrics(DateTime? startDate = null, DateTime? endDate = null)
        {
            try
            {
                string sDate = startDate.HasValue ? $"'{startDate.Value:yyyy-MM-dd}'" : "NULL";
                string eDate = endDate.HasValue ? $"'{endDate.Value:yyyy-MM-dd}'" : "NULL";
                string query = $"EXEC usp_GetDashboardMetricsByDate @StartDate={sDate}, @EndDate={eDate}";
                
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<DashboardMetricsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                DashboardMetricsDto data = null;

                if (statusCode == 200 && ds.Tables.Count > 6)
                {
                    data = new DashboardMetricsDto
                    {
                        Summary = DataRowToObject.CreateItemFromRow<DashboardStatsDto>(ds.Tables[1].Rows[0]),
                        PipelineTrend = DataRowToObject.CreateListFromTable<PipelineTrendDto>(ds.Tables[2]),
                        DepartmentDistribution = DataRowToObject.CreateListFromTable<DepartmentDistributionDto>(ds.Tables[3]),
                        RecentApplications = DataRowToObject.CreateListFromTable<RecentCandidateDto>(ds.Tables[4]),
                        RecruiterPerformance = DataRowToObject.CreateListFromTable<RecruiterPerformanceDto>(ds.Tables[5]),
                        CandidateSources = DataRowToObject.CreateListFromTable<CandidateSourceDto>(ds.Tables[6])
                    };
                }

                return new ApiResponseModel<DashboardMetricsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    Data = data,
                    StatusCode = statusCode
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DashboardMetricsDto> { Success = false, Message = "Error fetching dashboard metrics", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
    }
}
