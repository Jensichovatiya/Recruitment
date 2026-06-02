using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;

namespace tutor.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class InvoiceController : ControllerBase
    {
        private readonly IInvoiceService _invoiceService;

        public InvoiceController(IInvoiceService invoiceService)
        {
            _invoiceService = invoiceService;
        }

        [HttpGet("GetAll/{tutorId}")]
        public async Task<IActionResult> GetAll(int tutorId)
        {
            var response = await _invoiceService.GetInvoices(tutorId);
            return Ok(response);
        }
    }
}
