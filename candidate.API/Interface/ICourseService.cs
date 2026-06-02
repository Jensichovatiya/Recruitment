using System.Collections.Generic;
using System.Threading.Tasks;
using candidate.API.Helper;
using candidate.API.Models;

namespace candidate.API.Interface
{
    public interface ICourseService
    {
        Task<ApiResponseModel<CandidateCourseDto>> GetCourseById(string id, int? candidateId = null);
        Task<ApiResponseModel<List<CandidateCourseDto>>> GetActiveCourses();
        Task<ApiResponseModel<bool>> AddToCart(int candidateId, int courseId);
        Task<ApiResponseModel<bool>> RemoveFromCart(int candidateId, int courseId);
        Task<ApiResponseModel<List<CandidateCourseDto>>> GetCartItems(int candidateId);
        Task<ApiResponseModel<object>> GetCartSummary(int candidateId, string? couponCode);
        Task<ApiResponseModel<object>> ProcessCheckout(CheckoutDto checkout);
        Task<ApiResponseModel<bool>> SubmitReviewAsync(SubmitReviewDto request);
    }
}
