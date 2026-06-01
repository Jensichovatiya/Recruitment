using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;

namespace tutor.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LookupController : ControllerBase
    {
        private readonly ILookupService _lookupService;

        public LookupController(ILookupService lookupService)
        {
            _lookupService = lookupService;
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAllLookupsAsync()
        {
            var result = await _lookupService.GetAllLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
