using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface IMentoringService
    {
        Task<ApiResponseModel<MentoringResponse>> AddEditMentoringSession(MentoringRequest request);
        Task<ApiResponseModel<List<MentoringSession>>> GetAllMentoringSessions();
        Task<ApiResponseModel<MentoringSession>> GetMentoringSessionById(string id);
        Task<ApiResponseModel<bool>> DeleteMentoringSession(string id);
        Task<ApiResponseModel<List<LookupModel>>> GetSessionTypes();
    }
}
