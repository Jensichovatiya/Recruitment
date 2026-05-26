using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ReportsController : ControllerBase
    {
        private readonly IReportsService _reportsService;

        public ReportsController(IReportsService reportsService)
        {
            _reportsService = reportsService;
        }

        #region Reports

        [HttpGet("GetReportsData")]
        public async Task<IActionResult> GetReportsDataAsync()
        {
            var result = await _reportsService.GetReportsDataAsync();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        #endregion
    }
}
