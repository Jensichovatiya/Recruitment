using System;
using System.IO;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using candidate.API.Helper;
using candidate.API.Interface;
using candidate.API.Models;

namespace candidate.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PaymentGatewayController : ControllerBase
    {
        private readonly IPaymentGatewayService _gatewayService;
        private readonly GeneralFunctions _generalFunctions;

        public PaymentGatewayController(IPaymentGatewayService gatewayService, GeneralFunctions generalFunctions)
        {
            _gatewayService = gatewayService;
            _generalFunctions = generalFunctions;
        }

        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetAllAsync()
        {
            var result = await _gatewayService.GetPaymentGatewaysAsync();
            return Ok(result);
        }

        [HttpGet("{id}")]
        [Authorize]
        public async Task<IActionResult> GetByIdAsync(int id)
        {
            var result = await _gatewayService.GetPaymentGatewaysAsync(id);
            if (result.Success && result.Data != null && result.Data.Count > 0)
            {
                return Ok(new ApiResponseModel<PaymentGatewayDto>
                {
                    Success = true,
                    Message = result.Message,
                    StatusCode = result.StatusCode,
                    Data = result.Data[0]
                });
            }
            return NotFound(new ApiResponseModel<object>
            {
                Success = false,
                Message = "Payment gateway not found.",
                StatusCode = 404
            });
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> SaveAsync([FromBody] SavePaymentGatewayDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(new ApiResponseModel<object> { Success = false, Message = "Validation failed", StatusCode = 400 });
            }

            var user = _generalFunctions.GetCurrentUserSessionId();
            var result = await _gatewayService.SavePaymentGatewayAsync(dto, user);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPut]
        [Authorize]
        public async Task<IActionResult> UpdateAsync([FromBody] SavePaymentGatewayDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(new ApiResponseModel<object> { Success = false, Message = "Validation failed", StatusCode = 400 });
            }

            var user = _generalFunctions.GetCurrentUserSessionId();
            var result = await _gatewayService.UpdatePaymentGatewayAsync(dto, user);
            return StatusCode(result.StatusCode, result);
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> DeleteAsync(int id)
        {
            var result = await _gatewayService.DeletePaymentGatewayAsync(id);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("sync/{id}")]
        [Authorize]
        public async Task<IActionResult> SyncMethodsAsync(int id)
        {
            var user = _generalFunctions.GetCurrentUserSessionId();
            var result = await _gatewayService.SyncGatewayMethodsAsync(id, user);
            return StatusCode(result.StatusCode, result);
        }

        [HttpPost("webhook/verify")]
        public async Task<IActionResult> VerifyWebhookAsync([FromQuery] string gatewayName = "RazorPay")
        {
            // Read raw body stream for signature verification
            string payload;
            using (var reader = new StreamReader(Request.Body, Encoding.UTF8))
            {
                payload = await reader.ReadToEndAsync();
            }

            // Get RazorPay signature from headers
            string signature = Request.Headers["X-Razorpay-Signature"].ToString();
            
            if (string.IsNullOrEmpty(signature))
            {
                return BadRequest(new ApiResponseModel<bool>
                {
                    Success = false,
                    Message = "X-Razorpay-Signature header is missing.",
                    StatusCode = 400,
                    Data = false
                });
            }

            var result = await _gatewayService.VerifyWebhookSignatureAsync(payload, signature, gatewayName);
            if (result.Success && result.Data)
            {
                return Ok(result);
            }
            return BadRequest(result);
        }
    }
}
