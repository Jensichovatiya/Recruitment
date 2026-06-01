using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PayoutController : ControllerBase
    {
        private readonly IPayoutService _payoutService;

        public PayoutController(IPayoutService payoutService)
        {
            _payoutService = payoutService;
        }

        [HttpGet("GetAll/{tutorId}")]
        public async Task<IActionResult> GetAll(int tutorId)
        {
            var response = await _payoutService.GetPayouts(tutorId);
            return Ok(response);
        }

        [HttpGet("GetMethods/{tutorId}")]
        public async Task<IActionResult> GetMethods(int tutorId)
        {
            var response = await _payoutService.GetPayouts(tutorId);
            if (response.Success && response.Data != null)
            {
                return Ok(new ApiResponseModel<List<PayoutMethodConfig>>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = response.Data.Methods
                });
            }
            return Ok(new ApiResponseModel<List<PayoutMethodConfig>>
            {
                Success = false,
                Message = response.Message,
                StatusCode = response.StatusCode,
                Data = new List<PayoutMethodConfig>()
            });
        }
        [HttpPost("UpsertMethod")]
        public async Task<IActionResult> UpsertMethod([FromBody] object data)
        {
            string jsonData = System.Text.Json.JsonSerializer.Serialize(data);
            var response = await _payoutService.UpsertPayoutMethod(jsonData);
            return Ok(response);
        }

        [HttpDelete("DeleteMethod/{methodId}/{tutorId}")]
        public async Task<IActionResult> DeleteMethod(int methodId, int tutorId)
        {
            var response = await _payoutService.DeletePayoutMethod(methodId, tutorId);
            return Ok(response);
        }
        [HttpGet("GetById/{payoutId}")]
        public async Task<IActionResult> GetById(int payoutId)
        {
            var response = await _payoutService.GetPayoutById(payoutId);
            return Ok(response);
        }
        [HttpPost("Withdraw")]
        public async Task<IActionResult> Withdraw([FromBody] object data)
        {
            string jsonData = System.Text.Json.JsonSerializer.Serialize(data);
            var response = await _payoutService.CreatePayout(jsonData);
            return Ok(response);
        }

        // --- Admin Endpoints ---

        [HttpGet("Admin/GetPending")]
        public async Task<IActionResult> GetPendingPayouts()
        {
            var response = await _payoutService.GetPendingPayouts();
            return Ok(response);
        }

        [HttpPost("Admin/Approve/{payoutId}")]
        public async Task<IActionResult> ApprovePayout(int payoutId)
        {
            var response = await _payoutService.ApprovePayout(payoutId);
            return Ok(response);
        }

        [HttpPost("Admin/Process/{payoutId}")]
        public async Task<IActionResult> ProcessPayout(int payoutId)
        {
            var response = await _payoutService.ProcessPayout(payoutId);
            return Ok(response);
        }

        [HttpPost("Admin/Reject/{payoutId}")]
        public async Task<IActionResult> RejectPayout(int payoutId, [FromBody] RejectPayoutRequest data)
        {
            var response = await _payoutService.RejectPayout(payoutId, data?.Reason ?? "");
            return Ok(response);
        }
    }
}
