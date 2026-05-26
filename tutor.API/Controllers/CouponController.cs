using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CouponController : ControllerBase
    {
        private readonly ICouponService _couponService;

        public CouponController(ICouponService couponService)
        {
            _couponService = couponService;
        }

        [HttpPost("AddEdit")]
        public async Task<IActionResult> AddEditCouponAsync([FromBody] CouponRequest request)
        {
            var result = await _couponService.UpsertCoupon(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAllCouponsAsync([FromQuery] int? courseId = null)
        {
            var result = await _couponService.GetAllCoupons(courseId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetById/{id}")]
        public async Task<IActionResult> GetCouponByIdAsync(int id)
        {
            var result = await _couponService.GetCouponById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("Delete/{id}")]
        public async Task<IActionResult> DeleteCouponAsync(int id, [FromQuery] string user = "System")
        {
            var result = await _couponService.DeleteCoupon(id, user);
            return result.Success ? Ok(result) : BadRequest(result);
        }
        [HttpPost("Duplicate/{id}")]
        public async Task<IActionResult> DuplicateCouponAsync(int id, [FromQuery] string user = "System")
        {
            var result = await _couponService.DuplicateCoupon(id, user);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("ToggleStatus/{id}")]
        public async Task<IActionResult> ToggleStatusAsync(int id, [FromQuery] bool? isActive = null, [FromQuery] string user = "System")
        {
            var result = await _couponService.ToggleCouponStatus(id, isActive, user);
            return result.Success ? Ok(result) : BadRequest(result);
        }
        [HttpPost("Action")]
        public async Task<IActionResult> CouponActionAsync([FromBody] CouponActionRequest request)
        {
            var result = await _couponService.CouponAction(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
