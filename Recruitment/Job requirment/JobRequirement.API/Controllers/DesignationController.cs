using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DesignationController : ControllerBase
    {
        private readonly IDesignationService _designationService;

        public DesignationController(IDesignationService designationService) {
            _designationService = designationService;
        }

        #region Designation

        [HttpPost("AddEditDesignation")]
        public async Task<IActionResult> AddEditDesignationAsync([FromBody] DesignationRequest request)
        {
            var result = await _designationService.AddEditDesignation(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllDesignations")]
        public async Task<IActionResult> GetAllDesignationsAsync()
        {
            var result = await _designationService.GetAllDesignations();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetDesignationById/{id}")]
        public async Task<IActionResult> GetDesignationByIdAsync(string id)
        {
            var result = await _designationService.GetDesignationById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteDesignation/{id}")]
        public async Task<IActionResult> DeleteDesignationAsync(string id)
        {
            var result = await _designationService.DeleteDesignation(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("lookups")]
        public async Task<IActionResult> GetDesignationLookupsAsync()
        {
            var result = await _designationService.GetDesignationLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("hierarchy")]
        public async Task<IActionResult> GetDesignationHierarchyAsync()
        {
            var result = await _designationService.GetDesignationHierarchy();
            return result.Success ? Ok(result) : BadRequest(result);
        }
        #endregion
    }
}
