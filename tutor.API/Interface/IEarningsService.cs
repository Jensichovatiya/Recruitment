using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface IEarningsService
    {
        Task<ApiResponseModel<EarningsResponse>> GetEarnings(int tutorId);
    }
}
