using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;
using candidate.API.Helper;
using candidate.API.Interface;
using candidate.API.Models;

namespace candidate.API.Services
{
    public class CourseService : ICourseService
    {
        private readonly GeneralFunctions _gf;

        public CourseService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<List<CandidateCourseDto>>> GetActiveCourses()
        {
            try
            {
                string query = "EXEC USP_Course_GetActive";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                var list = new List<CandidateCourseDto>();
                if (ds != null && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<CandidateCourseDto>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<CandidateCourseDto>>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CandidateCourseDto>> { Success = false, Message = "Error fetching active courses", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<CandidateCourseDto>> GetCourseById(string id, int? candidateId)
        {
            try
            {
                string query = $"EXEC USP_Course_GetById_Candidate @CourseId=N'{id.Replace("'", "''")}'" + (candidateId.HasValue ? $", @CandidateId={candidateId.Value}" : "");
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<CandidateCourseDto> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                CandidateCourseDto? mappedDetail = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    mappedDetail = DataRowToObject.CreateItemFromRow<CandidateCourseDto>(ds.Tables[1].Rows[0]);
                    
                    if (ds.Tables.Count > 2)
                        mappedDetail.WhatYoullLearn = ds.Tables[2].AsEnumerable().Select(r => r["Skill"]?.ToString() ?? "").ToArray();
                    
                    if (ds.Tables.Count > 3)
                        mappedDetail.Requirements = ds.Tables[3].AsEnumerable().Select(r => r["Requirement"]?.ToString() ?? "").ToArray();
                    
                    if (ds.Tables.Count > 4)
                        mappedDetail.Reviews = DataRowToObject.CreateListFromTable<ReviewDto>(ds.Tables[4]);
                    
                    if (ds.Tables.Count > 5)
                        mappedDetail.QA = DataRowToObject.CreateListFromTable<QaDto>(ds.Tables[5]);
                }

                return new ApiResponseModel<CandidateCourseDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = mappedDetail
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CandidateCourseDto> { Success = false, Message = "Error fetching course", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> AddToCart(int candidateId, int courseId)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateId", candidateId },
                    { "CourseId", courseId }
                };
                
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Cart_Add", parameters);
                
                bool success = false;
                string message = "Failed to add";
                
                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    DataRow row = ds.Tables[0].Rows[0];
                    success = Convert.ToInt32(row["Result"]) == 1;
                    message = row["Message"].ToString();
                }
                
                return new ApiResponseModel<bool>
                {
                    Success = success,
                    Message = message,
                    StatusCode = success ? 200 : 400,
                    Data = success
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error adding to cart", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> RemoveFromCart(int candidateId, int courseId)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateId", candidateId },
                    { "CourseId", courseId }
                };
                
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Cart_Remove", parameters);
                
                bool success = false;
                string message = "Failed to remove";
                
                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    DataRow row = ds.Tables[0].Rows[0];
                    success = Convert.ToInt32(row["Result"]) == 1;
                    message = row["Message"].ToString();
                }
                
                return new ApiResponseModel<bool>
                {
                    Success = success,
                    Message = message,
                    StatusCode = success ? 200 : 400,
                    Data = success
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error removing from cart", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<CandidateCourseDto>>> GetCartItems(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateId", candidateId }
                };
                
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Cart_GetItems", parameters);
                
                var list = new List<CandidateCourseDto>();
                if (ds != null && ds.Tables.Count > 0)
                {
                    list = DataRowToObject.CreateListFromTable<CandidateCourseDto>(ds.Tables[0]);
                }
                
                return new ApiResponseModel<List<CandidateCourseDto>>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CandidateCourseDto>> { Success = false, Message = "Error fetching cart items", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
        public async Task<ApiResponseModel<object>> GetCartSummary(int candidateId, string? couponCode)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateId", candidateId },
                    { "CouponCode", couponCode ?? (object)DBNull.Value }
                };
                
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Cart_GetSummary", parameters);
                
                if (ds == null || ds.Tables.Count < 2)
                    return new ApiResponseModel<object> { Success = false, Message = "Error fetching summary", StatusCode = 500 };

                var summary = new
                {
                    Subtotal = Convert.ToDecimal(ds.Tables[0].Rows[0]["Subtotal"]),
                    Discount = Convert.ToDecimal(ds.Tables[0].Rows[0]["Discount"]),
                    Tax = Convert.ToDecimal(ds.Tables[0].Rows[0]["Tax"]),
                    Total = Convert.ToDecimal(ds.Tables[0].Rows[0]["Total"]),
                    CouponMessage = ds.Tables[0].Rows[0]["CouponMessage"].ToString(),
                    IsValidCoupon = Convert.ToBoolean(ds.Tables[0].Rows[0]["IsValidCoupon"])
                };

                var items = DataRowToObject.CreateListFromTable<CandidateCourseDto>(ds.Tables[1]);

                return new ApiResponseModel<object>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = new { Summary = summary, Items = items }
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> ProcessCheckout(CheckoutDto checkout)
        {
            try
            {
                var parameters = checkout.GetType().GetProperties()
                    .ToDictionary(p => p.Name, p => p.GetValue(checkout) ?? DBNull.Value);
                
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_Checkout_Process", parameters);
                
                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<object> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                return new ApiResponseModel<object>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = statusCode == 200 ? new { OrderNumber = row["OrderNumber"] } : null
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object> { Success = false, Message = "Error processing checkout", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> EnrollFreeCourse(int candidateId, int courseId)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateId", candidateId },
                    { "CourseId", courseId }
                };

                DataSet ds = await _gf.GetDataSetFromStoredProcedureAsync("USP_Course_EnrollFree", parameters);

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
                return new ApiResponseModel<bool> { Success = false, Message = "Error enrolling in free course", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
    }
}
