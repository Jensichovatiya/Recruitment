using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FormBuilderController : ControllerBase
    {
        private readonly IFormBuilderService _formBuilderService;

        public FormBuilderController(IFormBuilderService formBuilderService)
        {
            _formBuilderService = formBuilderService;
        }

        [HttpPost("save")]
        public async Task<IActionResult> SaveForm([FromBody] SaveFormRequest request)
        {
            var response = await _formBuilderService.SaveForm(request.JobId, request.Schema);
            return Ok(response);
        }

        [HttpGet("load/{jobId}")]
        public async Task<IActionResult> LoadForm(long jobId)
        {
            var response = await _formBuilderService.GetForm(jobId);
            return Ok(response);
        }
        [HttpPost("save-template")]
        public async Task<IActionResult> SaveTemplate([FromBody] SaveTemplateRequest request)
        {
            var response = await _formBuilderService.SaveTemplate(request.Id, request.Name, request.Schema, request.JobId);
            return Ok(response);
        }

        [HttpGet("templates")]
        public async Task<IActionResult> GetTemplates()
        {
            var response = await _formBuilderService.GetTemplates();
            return Ok(response);
        }
    }

    public class SaveFormRequest
    {
        public long JobId { get; set; }
        public string Schema { get; set; }
    }

    public class SaveTemplateRequest
    {
        public long Id { get; set; }
        public string Name { get; set; }
        public string Schema { get; set; }
        public long JobId { get; set; }
    }
}
