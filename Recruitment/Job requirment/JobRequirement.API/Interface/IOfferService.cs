using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface IOfferService
    {
        Task<ApiResponseModel<OfferResponse>> GetOfferById(long offerId);
        Task<ApiResponseModel<OfferResponse>> GetLatestOfferByCandidateId(long candidateId);
        Task<ApiResponseModel<OfferResponse>> AddEditOffer(OfferRequest request);
        Task<ApiResponseModel<bool>> DeleteOffer(long offerId);
    }
}
