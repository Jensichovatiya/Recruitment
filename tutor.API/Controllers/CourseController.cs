using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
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

        [HttpPost("AddEdit")]
        public async Task<IActionResult> AddEditCourseAsync([FromBody] CourseRequest request)
        {
            var result = await _courseService.AddEditCourse(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetDropdownData")]
        public async Task<IActionResult> GetDropdownDataAsync()
        {
            var result = await _courseService.GetDropdownData();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAllCoursesAsync()
        {
            var result = await _courseService.GetAllCourses();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetActiveCourses")]
        public async Task<IActionResult> GetActiveCoursesAsync()
        {
            var result = await _courseService.GetActiveCourses();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetById/{id}")]
        public async Task<IActionResult> GetCourseByIdAsync(string id)
        {
            var result = await _courseService.GetCourseById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("Duplicate/{id}")]
        public async Task<IActionResult> DuplicateCourseAsync(int id)
        {
            var result = await _courseService.DuplicateCourse(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("Delete/{id}")]
        public async Task<IActionResult> DeleteCourseAsync(string id)
        {
            var result = await _courseService.DeleteCourse(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
