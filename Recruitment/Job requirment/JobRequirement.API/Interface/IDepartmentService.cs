using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IDepartmentService
    {
        #region department
        Task<ApiResponseModel<DepartmentResponse>> AddEditDepartment(DepartmentRequest request);
        #endregion
        Task<ApiResponseModel<DepartmentResponse>> GetDepartmentById(string id);
        Task<ApiResponseModel<List<DepartmentResponse>>> GetAllDepartments();
        Task<ApiResponseModel<bool>> DeleteDepartment(string id);
        Task<ApiResponseModel<DepartmentLookupsDto>> GetDepartmentLookups(long? excludeDepartmentId = null);
        Task<ApiResponseModel<List<DepartmentDirectoryDto>>> GetDepartmentsDirectory(string searchTerm = null);
    }
}
