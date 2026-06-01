using System;
using System.Collections.Generic;
using System.Data;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;
using Newtonsoft.Json;

namespace tutor.API.Services
{
    public class PromotionService : IPromotionService
    {
        private readonly GeneralFunctions _gf;

        public PromotionService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<int>> UpsertPromotion(PromotionRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_Promotion_Upsert @JsonData=N'{json.Replace("'", "''")}'";

                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<int> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int promotionId = row.Table.Columns.Contains("PromotionID") && row["PromotionID"] != DBNull.Value ? Convert.ToInt32(row["PromotionID"]) : 0;

                return new ApiResponseModel<int>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = promotionId
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<int> { Success = false, Message = "Error saving promotion", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<Promotion>>> GetAllPromotions()
        {
            try
            {
                string query = "EXEC USP_Promotion_GetAll";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                var list = new List<Promotion>();
                if (ds != null && ds.Tables.Count > 0)
                {
                    list = DataRowToObject.CreateListFromTable<Promotion>(ds.Tables[0]);
                    foreach (var p in list)
                    {
                        p.TotalCourses = string.IsNullOrEmpty(p.CourseIDs) ? 0 : p.CourseIDs.Split(',').Length;
                        p.ConversionRate = p.Views > 0 ? Math.Round((decimal)p.Conversions / p.Views * 100, 1) : 0;
                    }
                }

                return new ApiResponseModel<List<Promotion>>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<Promotion>> { Success = false, Message = "Error fetching promotions", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<Promotion>> GetPromotionById(int id)
        {
            try
            {
                string query = $"EXEC USP_Promotion_GetById @PromotionID={id}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<Promotion> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                if (statusCode != 200)
                    return new ApiResponseModel<Promotion> { Success = false, Message = message, StatusCode = statusCode };

                var promotion = DataRowToObject.CreateItemFromRow<Promotion>(row);
                promotion.TotalCourses = string.IsNullOrEmpty(promotion.CourseIDs) ? 0 : promotion.CourseIDs.Split(',').Length;
                promotion.ConversionRate = promotion.Views > 0 ? Math.Round((decimal)promotion.Conversions / promotion.Views * 100, 1) : 0;

                return new ApiResponseModel<Promotion>
                {
                    Success = true,
                    Message = message,
                    Data = promotion,
                    StatusCode = statusCode
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<Promotion> { Success = false, Message = "Error fetching promotion", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeletePromotion(int id, string user)
        {
            try
            {
                string query = $"EXEC USP_Promotion_Delete @PromotionID={id}, @User='{user.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", StatusCode = 500 };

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
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting promotion", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
    }
}
