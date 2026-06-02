using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OfferController : ControllerBase
    {
        private readonly IOfferService _offerService;

        public OfferController(IOfferService offerService)
        {
            _offerService = offerService;
        }

        [HttpPost("AddEditOffer")]
        public async Task<IActionResult> AddEditOfferAsync([FromBody] OfferRequest request)
        {
            var result = await _offerService.AddEditOffer(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetOfferById/{offerId}")]
        public async Task<IActionResult> GetOfferByIdAsync(long offerId)
        {
            var result = await _offerService.GetOfferById(offerId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetLatestOfferByCandidateId/{candidateId}")]
        public async Task<IActionResult> GetLatestOfferByCandidateIdAsync(long candidateId)
        {
            var result = await _offerService.GetLatestOfferByCandidateId(candidateId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteOffer/{offerId}")]
        public async Task<IActionResult> DeleteOfferAsync(long offerId)
        {
            var result = await _offerService.DeleteOffer(offerId);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
