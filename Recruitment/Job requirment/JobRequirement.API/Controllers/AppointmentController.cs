using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AppointmentController : ControllerBase
    {
        private readonly IAppointmentService _appointmentService;

        public AppointmentController(IAppointmentService appointmentService)
        {
            _appointmentService = appointmentService;
        }
        #region Appointment
        [HttpPost("AddEditAppointment")]
        public async Task<IActionResult> AddEditAppointmentAsync([FromBody] AppointmentRequest request)
        {
            var result = await _appointmentService.AddEditAppointment(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAppointmentById/{id}")]
        public async Task<IActionResult> GetAppointmentByIdAsync(string id)
        {
            if (string.IsNullOrEmpty(id))
                return BadRequest(new ApiResponseModel<AppointmentResponse>
                {
                    Success = false,
                    Message = "ID is required",
                    StatusCode = 400
                });

            var result = await _appointmentService.GetAppointmentById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllAppointments")]
        public async Task<IActionResult> GetAllAppointmentsAsync()
        {
            var result = await _appointmentService.GetAllAppointments();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteAppointment/{appointmentId}")]
        public async Task<IActionResult> DeleteAppointmentAsync(long appointmentId)
        {
            if (appointmentId <= 0)
                return BadRequest(new ApiResponseModel<bool>
                {
                    Success = false,
                    Message = "AppointmentId must be greater than 0",
                    StatusCode = 400
                });

            var result = await _appointmentService.DeleteAppointment(appointmentId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("appointment-lookups")]
        public async Task<IActionResult> GetAppointmentLookupsAsync()
        {
            var result = await _appointmentService.GetAppointmentLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }
        #endregion
    }
}
