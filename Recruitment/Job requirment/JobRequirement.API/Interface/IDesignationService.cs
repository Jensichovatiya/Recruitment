using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IDesignationService
    {
        #region Designation
        Task<ApiResponseModel<DesignationResponse>> AddEditDesignation(DesignationRequest request);
        #endregion
        Task<ApiResponseModel<DesignationDetailDto>> GetDesignationById(string id);
        Task<ApiResponseModel<List<DesignationDetailDto>>> GetAllDesignations();
        Task<ApiResponseModel<bool>> DeleteDesignation(string id);
        Task<ApiResponseModel<DesignationLookupsDto>> GetDesignationLookups();
        Task<ApiResponseModel<List<DesignationHierarchyDto>>> GetDesignationHierarchy();
    }
}
