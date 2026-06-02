using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface ITutorService
    {
        Task<ApiResponseModel<TutorApplicationResponse>> AddEditTutorApplication(TutorApplicationRequest request);
        Task<ApiResponseModel<TutorApplication>> GetTutorApplicationById(string id);
        Task<ApiResponseModel<List<TutorApplication>>> GetAllTutorApplications();
        Task<ApiResponseModel<bool>> DeleteTutorApplication(string id);
    }
}
