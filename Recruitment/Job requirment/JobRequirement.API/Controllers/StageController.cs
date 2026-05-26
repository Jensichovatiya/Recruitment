using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StageController : ControllerBase
    {
        private readonly IStageService _stageService;

        public StageController(IStageService stageService)
        {
            _stageService = stageService;
        }

        #region Stage

        [HttpPost("AddEditStage")]
        public async Task<IActionResult> AddEditStageAsync([FromBody] StageRequest request)
        {
            var result = await _stageService.AddEditStage(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetStageById/{stageId}")]
        public async Task<IActionResult> GetStageByIdAsync(long stageId)
        {
            var result = await _stageService.GetStageById(stageId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllStages")]
        public async Task<IActionResult> GetAllStagesAsync()
        {
            var result = await _stageService.GetAllStages();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetByPipelineId/{pipelineId}")]
        public async Task<IActionResult> GetByPipelineIdAsync(long pipelineId)
        {
            var result = await _stageService.GetStagesByPipelineId(pipelineId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteStage/{stageId}")]
        public async Task<IActionResult> DeleteStageAsync(long stageId)
        {
            var result = await _stageService.DeleteStage(stageId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        #endregion
    }
}
