using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CertificatesController : ControllerBase
    {
        private readonly ICertificatesService _certificatesService;

        public CertificatesController(ICertificatesService certificatesService)
        {
            _certificatesService = certificatesService;
        }

        [HttpGet("GetAll/{candidateId}")]
        public async Task<IActionResult> GetAllCertificatesAsync(int candidateId)
        {
            var result = await _certificatesService.GetAllCertificates(candidateId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetByNumber/{certificateNumber}")]
        public async Task<IActionResult> GetCertificateByNumberAsync(string certificateNumber)
        {
            var result = await _certificatesService.GetCertificateByNumber(certificateNumber);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpPost("Issue")]
        public async Task<IActionResult> IssueCertificateAsync([FromBody] CertificateModel certificate)
        {
            var result = await _certificatesService.IssueCertificate(certificate);
            return result.Success ? Ok(result) : BadRequest(result);
        }
    }
}
