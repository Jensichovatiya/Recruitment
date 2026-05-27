using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IEmployeeService
    {
        Task<ApiResponseModel<List<EmployeeResponse>>> GetAllEmployees();
        Task<ApiResponseModel<EmployeeResponse>> GetEmployeeById(string id);
        Task<ApiResponseModel<EmployeeResponse>> AddEditEmployee(EmployeeRequest request, Microsoft.AspNetCore.Http.IFormFile profilePhoto = null, System.Collections.Generic.List<Microsoft.AspNetCore.Http.IFormFile> idProofs = null, Microsoft.AspNetCore.Http.IFormFile resume = null);
        Task<ApiResponseModel<bool>> DeleteEmployee(string id);
        Task<ApiResponseModel<EmploymentLookupsDto>> GetEmployeeEmploymentLookups();
        Task<ApiResponseModel<List<EmployeeDirectoryDto>>> GetEmployeeDirectory(string search, string team, int pageNumber, int pageSize, string id = null);
        Task<ApiResponseModel<List<EmployeeSearchResponse>>> SearchEmployees(EmployeeSearchRequest request);
        Task<ApiResponseModel<EmployeeDetailResponse>> GetEmployeeDetail(string id);
        Task<ApiResponseModel<List<EmployeeResponse>>> GetAllActiveEmployees();
        Task<ApiResponseModel<object>> GetMyInterviews(long employeeId, int pageNumber = 1, int pageSize = 10);
    }
}
