using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DepartmentController : ControllerBase
    {
        private readonly IDepartmentService _departmentService;

        public DepartmentController(IDepartmentService departmentService)
        {
            _departmentService = departmentService;
        }
        #region Department
        [HttpPost("AddEditDepartment")]
        public async Task<IActionResult> AddEditDepartmentAsync([FromBody] DepartmentRequest request)
        {
            var result = await _departmentService.AddEditDepartment(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("directory")]
        public async Task<IActionResult> GetDepartmentsDirectoryAsync([FromQuery] string searchTerm = null)
        {
            var result = await _departmentService.GetDepartmentsDirectory(searchTerm);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllDepartments")]
        public async Task<IActionResult> GetAllDepartmentsAsync()
        {
            var result = await _departmentService.GetAllDepartments();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetDepartmentById/{id}")]
        public async Task<IActionResult> GetDepartmentByIdAsync(string id)
        {
            if (string.IsNullOrEmpty(id))
                return BadRequest(new ApiResponseModel<DepartmentResponse>
                {
                    Success = false,
                    Message = "Id is required",
                    StatusCode = 400
                });

            var result = await _departmentService.GetDepartmentById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteDepartment/{id}")]
        public async Task<IActionResult> DeleteDepartmentAsync(string id)
        {
            if (string.IsNullOrEmpty(id))
                return BadRequest(new ApiResponseModel<bool>
                {
                    Success = false,
                    Message = "Id is required",
                    StatusCode = 400
                });

            var result = await _departmentService.DeleteDepartment(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetDepartmentLookups")]
        public async Task<IActionResult> GetDepartmentLookupsAsync([FromQuery] long? excludeDepartmentId = null)
        {
            var result = await _departmentService.GetDepartmentLookups(excludeDepartmentId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        #endregion
    }
}
