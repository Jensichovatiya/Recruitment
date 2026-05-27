using System.Data;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class ReportsService : IReportsService
    {
        private readonly GeneralFunctions _gf;

        public ReportsService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        #region Reports

        public async Task<ApiResponseModel<ReportsResponseDto>> GetReportsDataAsync()
        {
            try
            {
                string query = "EXEC usp_GetReportsDashboardData";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<ReportsResponseDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var response = new ReportsResponseDto
                {
                    Stats = new ReportsStatsDto(),
                    Funnel = new ReportsFunnelDto { HiringFunnel = new List<HiringFunnelDto>() },
                    Metrics = new ReportsMetricsDto { SourceMetrics = new List<SourceMetricDto>(), DepartmentMetrics = new List<DepartmentMetricDto>() },
                    TimeToHireTrend = new List<TrendDto>(),
                    CostPerHireTrend = new List<TrendDto>()
                };

                if (statusCode == 200)
                {
                    if (ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0) response.Stats = DataRowToObject.CreateItemFromRow<ReportsStatsDto>(ds.Tables[1].Rows[0]);
                    if (ds.Tables.Count > 2) response.Funnel.HiringFunnel = DataRowToObject.CreateListFromTable<HiringFunnelDto>(ds.Tables[2]);
                    if (ds.Tables.Count > 3) response.Metrics.SourceMetrics = DataRowToObject.CreateListFromTable<SourceMetricDto>(ds.Tables[3]);
                    if (ds.Tables.Count > 4) response.Metrics.DepartmentMetrics = DataRowToObject.CreateListFromTable<DepartmentMetricDto>(ds.Tables[4]);
                    if (ds.Tables.Count > 5) response.TimeToHireTrend = DataRowToObject.CreateListFromTable<TrendDto>(ds.Tables[5]);
                    if (ds.Tables.Count > 6) response.CostPerHireTrend = DataRowToObject.CreateListFromTable<TrendDto>(ds.Tables[6]);
                }

                return new ApiResponseModel<ReportsResponseDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = response
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<ReportsResponseDto> { Success = false, Message = "Error fetching reports data", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion
    }
}
