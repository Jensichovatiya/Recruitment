using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface IPromotionService
    {
        Task<ApiResponseModel<int>> UpsertPromotion(PromotionRequest request);
        Task<ApiResponseModel<List<Promotion>>> GetAllPromotions();
        Task<ApiResponseModel<Promotion>> GetPromotionById(int id);
        Task<ApiResponseModel<bool>> DeletePromotion(int id, string user);
    }
}
