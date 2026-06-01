using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EmployeeController : ControllerBase
    {
        private readonly IEmployeeService _employeeService;

        public EmployeeController(IEmployeeService employeeService)
        {
            _employeeService = employeeService;
        }
        #region Employee
        [HttpPost("AddEditEmployee")]
        public async Task<IActionResult> AddEditEmployeeAsync([FromForm] string requestData, Microsoft.AspNetCore.Http.IFormFile? profileImage = null)
        {
            var request = Newtonsoft.Json.JsonConvert.DeserializeObject<EmployeeRequest>(requestData);
            if (request == null)
            {
                return BadRequest(new ApiResponseModel<EmployeeResponse>
                {
                    Success = false,
                    Message = "Invalid request data",
                    StatusCode = 400
                });
            }

            if (profileImage != null)
            {
                var uploadsFolder = System.IO.Path.Combine(System.IO.Directory.GetCurrentDirectory(), "uploads", "employees");
                if (!System.IO.Directory.Exists(uploadsFolder))
                {
                    System.IO.Directory.CreateDirectory(uploadsFolder);
                }
                var fileName = $"{System.Guid.NewGuid()}{System.IO.Path.GetExtension(profileImage.FileName)}";
                var path = System.IO.Path.Combine(uploadsFolder, fileName);
                using var stream = new System.IO.FileStream(path, System.IO.FileMode.Create);
                await profileImage.CopyToAsync(stream);
                request.ProfilePictureUrl = $"/uploads/employees/{fileName}";
            }

            var result = await _employeeService.AddEditEmployee(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllEmployees")]
        public async Task<IActionResult> GetAllEmployeesAsync()
        {
            var result = await _employeeService.GetAllEmployees();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllActive")]
        public async Task<IActionResult> GetAllActiveAsync()
        {
            var result = await _employeeService.GetAllActiveEmployees();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("MyInterviews/{employeeId}")]
        public async Task<IActionResult> GetMyInterviewsAsync(long employeeId, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
        {
            var result = await _employeeService.GetMyInterviews(employeeId, pageNumber, pageSize);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetEmployeeAsync(string id)
        {
            if (string.IsNullOrEmpty(id))
                return BadRequest(new ApiResponseModel<EmployeeDetailResponse>
                {
                    Success = false,
                    Message = "Id is required",
                    StatusCode = 400
                });

            var result = await _employeeService.GetEmployeeDetail(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteEmployee/{id}")]
        public async Task<IActionResult> DeleteEmployeeAsync(string id)
        {
            if (string.IsNullOrEmpty(id))
                return BadRequest(new ApiResponseModel<bool>
                {
                    Success = false,
                    Message = "Id is required",
                    StatusCode = 400
                });

            var result = await _employeeService.DeleteEmployee(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("lookups")]
        public async Task<IActionResult> GetEmployeeEmploymentLookupsAsync()
        {
            var result = await _employeeService.GetEmployeeEmploymentLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("directory")]
        public async Task<IActionResult> GetEmployeeDirectoryAsync([FromQuery] string search = null, [FromQuery] string team = null, [FromQuery] string department = null, [FromQuery] string designation = null, [FromQuery] long? jobId = null, [FromQuery] string id = null, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 8)
        {
            var result = await _employeeService.GetEmployeeDirectory(search, team, pageNumber, pageSize, id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        #endregion
    }
}
