using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IAppointmentService
    {
        Task<ApiResponseModel<List<AppointmentResponse>>> GetAllAppointments();
        Task<ApiResponseModel<AppointmentResponse>> GetAppointmentById(string id);
        #region appoinment
        Task<ApiResponseModel<AppointmentResponse>> AddEditAppointment(AppointmentRequest request);
        #endregion
        Task<ApiResponseModel<bool>> DeleteAppointment(long appointmentId);
        Task<ApiResponseModel<AppointmentLookupsDto>> GetAppointmentLookups();
    }
}
