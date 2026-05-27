using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface ICouponService
    {
        Task<ApiResponseModel<int>> UpsertCoupon(CouponRequest request);
        Task<ApiResponseModel<List<Coupon>>> GetAllCoupons(int? courseId = null);
        Task<ApiResponseModel<Coupon>> GetCouponById(int id);
        Task<ApiResponseModel<bool>> DeleteCoupon(int id, string user);
        Task<ApiResponseModel<int>> DuplicateCoupon(int id, string user);
        Task<ApiResponseModel<bool>> ToggleCouponStatus(int id, bool? isActive, string user);
        Task<ApiResponseModel<int>> CouponAction(CouponActionRequest request);
    }
}
