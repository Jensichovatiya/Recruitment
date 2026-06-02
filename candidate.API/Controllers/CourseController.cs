using Microsoft.AspNetCore.Mvc;
using candidate.API.Interface;
using candidate.API.Models;
using System.Threading.Tasks;

namespace candidate.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CourseController : ControllerBase
    {
        private readonly ICourseService _courseService;

        public CourseController(ICourseService courseService)
        {
            _courseService = courseService;
        }

        [HttpGet("GetActiveCourses")]
        public async Task<IActionResult> GetActiveCoursesAsync()
        {
            var result = await _courseService.GetActiveCourses();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetCourseById/{id}")]
        public async Task<IActionResult> GetCourseByIdAsync(string id, [FromQuery] int? candidateId)
        {
            var result = await _courseService.GetCourseById(id, candidateId);
            return result.Success ? Ok(result) : BadRequest(result);
        }
        [HttpPost("AddToCart")]
        public async Task<IActionResult> AddToCartAsync([FromQuery] int candidateId, [FromQuery] int courseId)
        {
            var result = await _courseService.AddToCart(candidateId, courseId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("RemoveFromCart")]
        public async Task<IActionResult> RemoveFromCartAsync([FromQuery] int candidateId, [FromQuery] int courseId)
        {
            var result = await _courseService.RemoveFromCart(candidateId, courseId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetCartItems/{candidateId}")]
        public async Task<IActionResult> GetCartItemsAsync(int candidateId)
        {
            var result = await _courseService.GetCartItems(candidateId);
            return result.Success ? Ok(result) : BadRequest(result);
        }
        [HttpGet("GetCartSummary/{candidateId}")]
        public async Task<IActionResult> GetCartSummaryAsync(int candidateId, [FromQuery] string? couponCode)
        {
            var result = await _courseService.GetCartSummary(candidateId, couponCode);
            return result.Success ? Ok(result) : BadRequest(result);
        }
        [HttpPost("Checkout")]
        public async Task<IActionResult> CheckoutAsync([FromBody] CheckoutDto checkout)
        {
            var result = await _courseService.ProcessCheckout(checkout);
            return result.Success ? Ok(result) : BadRequest(result);
        }
        [HttpPost("EnrollFree")]
        public async Task<IActionResult> EnrollFreeAsync([FromQuery] int candidateId, [FromQuery] int courseId)
        {
            var result = await _courseService.EnrollFreeCourse(candidateId, courseId);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
