using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;

namespace tutor.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class EarningsController : ControllerBase
    {
        private readonly IEarningsService _earningsService;

        public EarningsController(IEarningsService earningsService)
        {
            _earningsService = earningsService;
        }

        [HttpGet("GetAll/{tutorId}")]
        public async Task<IActionResult> GetAll(int tutorId)
        {
            var response = await _earningsService.GetEarnings(tutorId);
            return Ok(response);
        }
    }
}
