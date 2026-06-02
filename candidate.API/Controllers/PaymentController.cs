using Microsoft.AspNetCore.Mvc;
using candidate.API.Interface;
using System.Threading.Tasks;

namespace candidate.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PaymentController : ControllerBase
    {
        private readonly IPaymentService _paymentService;

        public PaymentController(IPaymentService paymentService)
        {
            _paymentService = paymentService;
        }

        [HttpPost("CreateOrder")]
        public async Task<IActionResult> CreateOrderAsync([FromQuery] decimal amount)
        {
            var result = await _paymentService.CreateOrder(amount);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("VerifyPayment")]
        public async Task<IActionResult> VerifyPaymentAsync([FromBody] PaymentVerificationRequest request)
        {
            var result = await _paymentService.VerifyPayment(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetActiveGateway")]
        public async Task<IActionResult> GetActiveGatewayAsync()
        {
            var result = await _paymentService.GetActiveGatewayAsync();
            if (result.Success)
            {
                return Ok(result);
            }
            return NotFound(result);
        }

        [HttpGet("GetRazorpayMethods")]
        public async Task<IActionResult> GetRazorpayMethods([FromQuery] string keyId)
        {
            if (string.IsNullOrEmpty(keyId)) return BadRequest();
            try
            {
                using var client = new System.Net.Http.HttpClient();
                var response = await client.GetAsync($"https://api.razorpay.com/v1/methods?key_id={keyId}");
                if (response.IsSuccessStatusCode)
                {
                    var content = await response.Content.ReadAsStringAsync();
                    return Content(content, "application/json");
                }
                return BadRequest("Failed to fetch from Razorpay");
            }
            catch (System.Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }
    }
}
