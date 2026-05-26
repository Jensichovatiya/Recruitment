using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MockTestController : ControllerBase
    {
        private readonly IMockTestService _mockTestService;

        public MockTestController(IMockTestService mockTestService)
        {
            _mockTestService = mockTestService;
        }

        [HttpPost("AddEdit")]
        public async Task<IActionResult> AddEditMockTestAsync([FromBody] MockTestRequest request)
        {
            var result = await _mockTestService.AddEditMockTest(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAllMockTestsAsync([FromQuery] int candidateId = 1)
        {
            var result = await _mockTestService.GetAllMockTests(candidateId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetById/{id}")]
        public async Task<IActionResult> GetMockTestByIdAsync(string id)
        {
            var result = await _mockTestService.GetMockTestById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("Delete/{id}")]
        public async Task<IActionResult> DeleteMockTestAsync(string id)
        {
            var result = await _mockTestService.DeleteMockTest(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("QuestionTypes")]
        public async Task<IActionResult> GetQuestionTypesAsync()
        {
            var result = await _mockTestService.GetQuestionTypes();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("SaveAttempt")]
        public async Task<IActionResult> SaveAttemptAsync([FromBody] MockTestAttemptRequest request)
        {
            var result = await _mockTestService.SaveMockTestAttempt(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
