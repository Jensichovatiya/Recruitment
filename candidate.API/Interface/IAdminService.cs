using System.Threading.Tasks;
using candidate.API.Helper;
using candidate.API.Models;

namespace candidate.API.Interface
{
    public interface IAdminService
    {
        Task<ApiResponseModel<AdminLoginResponseDto>> LoginAsync(AdminLoginDto loginDto);
    }
}
