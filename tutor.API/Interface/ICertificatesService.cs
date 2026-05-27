using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Models;
using tutor.API.Helper;

namespace tutor.API.Interface
{
    public interface ICertificatesService
    {
        Task<ApiResponseModel<List<CertificateModel>>> GetAllCertificates(int candidateId);
        Task<ApiResponseModel<CertificateModel>> GetCertificateByNumber(string certificateNumber);
        Task<ApiResponseModel<bool>> IssueCertificate(CertificateModel certificate);
    }
}
