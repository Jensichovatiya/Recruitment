using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LocationController : ControllerBase
    {
        private readonly ILocationService _locationService;

        public LocationController(ILocationService locationService)
        {
            _locationService = locationService;
        }

        [HttpPost("AddEditLocation")]
        public async Task<IActionResult> AddEditLocationAsync([FromBody] LocationRequest request)
        {
            if (request == null)
                return BadRequest(new ApiResponseModel<object> { Success = false, Message = "Request body is required", StatusCode = 400 });

            var result = await _locationService.AddEditLocation(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllLocations")]
        public async Task<IActionResult> GetAllLocationsAsync()
        {
            var result = await _locationService.GetAllLocations();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetLocationById/{id}")]
        public async Task<IActionResult> GetLocationByIdAsync(string id)
        {
            if (string.IsNullOrEmpty(id))
                return BadRequest(new ApiResponseModel<object>
                {
                    Success = false,
                    Message = "Id is required",
                    StatusCode = 400
                });

            var result = await _locationService.GetLocationById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteLocation/{id}")]
        public async Task<IActionResult> DeleteLocationAsync(string id)
        {
            if (string.IsNullOrEmpty(id))
                return BadRequest(new ApiResponseModel<bool>
                {
                    Success = false,
                    Message = "Id is required",
                    StatusCode = 400
                });

            var result = await _locationService.DeleteLocation(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("lookups")]
        public async Task<IActionResult> GetLocationLookupsAsync()
        {
            var result = await _locationService.GetLocationLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("directory")]
        public async Task<IActionResult> GetLocationsDirectoryAsync()
        {
            var result = await _locationService.GetLocationsDirectory();
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
