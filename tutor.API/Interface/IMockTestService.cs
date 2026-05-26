using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface IMockTestService
    {
        Task<ApiResponseModel<MockTestResponse>> AddEditMockTest(MockTestRequest request);
        Task<ApiResponseModel<List<MockTest>>> GetAllMockTests(int candidateId);
        Task<ApiResponseModel<MockTest>> GetMockTestById(string id);
        Task<ApiResponseModel<bool>> DeleteMockTest(string id);
        Task<ApiResponseModel<List<LookupModel>>> GetQuestionTypes();
        Task<ApiResponseModel<int>> SaveMockTestAttempt(MockTestAttemptRequest request);
    }
}
