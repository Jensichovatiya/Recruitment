using System.Threading.Tasks;
using candidate.API.Models;
using candidate.API.Helper;

namespace candidate.API.Interface
{
    public interface ITutorService
    {
        Task<ApiResponseModel<PublicTutorProfileDto>> GetTutorProfileByHandle(string handle);
    }
}
