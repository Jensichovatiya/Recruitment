using System;
using System.Collections.Generic;
using System.Data;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class CouponService : ICouponService
    {
        private readonly GeneralFunctions _gf;

        public CouponService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        private Dictionary<string, object> ModelToDictionary(object model)
        {
            var dict = new Dictionary<string, object>();
            if (model == null) return dict;
            foreach (var prop in model.GetType().GetProperties())
            {
                var value = prop.GetValue(model);
                dict[prop.Name] = value ?? DBNull.Value;
            }
            return dict;
        }

        public async Task<ApiResponseModel<int>> UpsertCoupon(CouponRequest request)
        {
            try
            {
                var parameters = ModelToDictionary(request);
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Coupon_Upsert", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<int> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int couponId = row["CouponID"] != DBNull.Value ? Convert.ToInt32(row["CouponID"]) : 0;

                return new ApiResponseModel<int>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = couponId
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<int> { Success = false, Message = "Error saving coupon", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<Coupon>>> GetAllCoupons(int? courseId = null)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CourseID", (object)courseId ?? DBNull.Value }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Coupon_GetAll", parameters);

                var coupons = new List<Coupon>();
                if (ds != null && ds.Tables.Count > 0)
                {
                    foreach (DataRow row in ds.Tables[0].Rows)
                    {
                        coupons.Add(DataRowToObject.CreateItemFromRow<Coupon>(row));
                    }
                }

                return new ApiResponseModel<List<Coupon>>
                {
                    Success = true,
                    Message = "Success",
                    Data = coupons,
                    StatusCode = 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<Coupon>> { Success = false, Message = "Error fetching coupons", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<Coupon>> GetCouponById(int id)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CouponID", id }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Coupon_GetById", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<Coupon> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                if (statusCode != 200)
                    return new ApiResponseModel<Coupon> { Success = false, Message = message, StatusCode = statusCode };

                var coupon = DataRowToObject.CreateItemFromRow<Coupon>(row);

                return new ApiResponseModel<Coupon>
                {
                    Success = true,
                    Message = message,
                    Data = coupon,
                    StatusCode = statusCode
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<Coupon> { Success = false, Message = "Error fetching coupon", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteCoupon(int id, string user)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CouponID", id },
                    { "User", user }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Coupon_Delete", parameters);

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
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting coupon", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<int>> DuplicateCoupon(int id, string user)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CouponID", id },
                    { "User", user }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Coupon_Duplicate", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<int> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int couponId = row["CouponID"] != DBNull.Value ? Convert.ToInt32(row["CouponID"]) : 0;

                return new ApiResponseModel<int>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = couponId
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<int> { Success = false, Message = "Error duplicating coupon", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> ToggleCouponStatus(int id, bool? isActive, string user)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CouponID", id },
                    { "IsActive", (object)isActive ?? DBNull.Value },
                    { "User", user }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Coupon_ToggleStatus", parameters);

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
                return new ApiResponseModel<bool> { Success = false, Message = "Error updating coupon status", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<int>> CouponAction(CouponActionRequest request)
        {
            try
            {
                var parameters = ModelToDictionary(request);
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Coupon_Action", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<int> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int couponId = row.Table.Columns.Contains("CouponID") && row["CouponID"] != DBNull.Value ? Convert.ToInt32(row["CouponID"]) : 0;

                return new ApiResponseModel<int>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = couponId
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<int> { Success = false, Message = "Error executing coupon action", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
    }
}
