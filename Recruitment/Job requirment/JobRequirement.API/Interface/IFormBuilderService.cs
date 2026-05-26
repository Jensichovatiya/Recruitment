using System.Threading.Tasks;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Interface
{
    public interface IFormBuilderService
    {
        Task<ApiResponseModel<bool>> SaveForm(long jobId, string schema);
        Task<ApiResponseModel<string>> GetForm(long jobId);
        Task<ApiResponseModel<long>> SaveTemplate(long id, string name, string schema, long jobId = 0);
        Task<ApiResponseModel<object>> GetTemplates();
    }
}
