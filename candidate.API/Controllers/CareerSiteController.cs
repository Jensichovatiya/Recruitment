using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;

namespace candidate.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CareerSiteController : ControllerBase
    {
        [HttpGet("get-data")]
        public IActionResult GetData()
        {
            var data = new
            {
                success = true,
                data = new
                {
                    jobs = new List<object>
                    {
                        new { id = "1", position = "Senior Frontend Engineer", department = "Engineering", location = "Remote", type = "Full Time", salaryRange = "$120k - $150k" },
                        new { id = "2", position = "Product Designer", department = "Design", location = "New York, NY", type = "Full Time", salaryRange = "$90k - $120k" },
                        new { id = "3", position = "Marketing Manager", department = "Marketing", location = "London, UK", type = "Contract", salaryRange = "£60k - £80k" }
                    }
                }
            };
            return Ok(data);
        }
    }
}
