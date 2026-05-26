using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PromotionController : ControllerBase
    {
        private readonly IPromotionService _promotionService;

        public PromotionController(IPromotionService promotionService)
        {
            _promotionService = promotionService;
        }

        [HttpPost("AddEdit")]
        public async Task<IActionResult> AddEditPromotionAsync([FromBody] PromotionRequest request)
        {
            var result = await _promotionService.UpsertPromotion(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAllPromotionsAsync()
        {
            var result = await _promotionService.GetAllPromotions();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetById/{id}")]
        public async Task<IActionResult> GetPromotionByIdAsync(int id)
        {
            var result = await _promotionService.GetPromotionById(id);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("Delete/{id}")]
        public async Task<IActionResult> DeletePromotionAsync(int id, [FromQuery] string user = "System")
        {
            var result = await _promotionService.DeletePromotion(id, user);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
