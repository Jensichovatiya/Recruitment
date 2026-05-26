using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface ILookupService
    {
        Task<ApiResponseModel<List<LookupDto>>> GetAllLookups();
    }
}
