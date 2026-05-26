using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface ILocationService
    {
        Task<ApiResponseModel<object>> AddEditLocation(LocationRequest request);
        Task<ApiResponseModel<object>> GetLocationById(string id);
        Task<ApiResponseModel<List<LocationResponse>>> GetAllLocations();
        Task<ApiResponseModel<bool>> DeleteLocation(string id);
        Task<ApiResponseModel<LocationLookupsDto>> GetLocationLookups();
        Task<ApiResponseModel<LocationsDirectoryResponseDto>> GetLocationsDirectory();
    }
}
