using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class EarningsService : IEarningsService
    {
        private readonly GeneralFunctions _gf;

        public EarningsService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<EarningsResponse>> GetEarnings(int tutorId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "TutorID", tutorId } };
                return await _gf.ExecuteReaderAndParseAsync<EarningsResponse>("USP_Earnings_GetAll", parameters);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<EarningsResponse> { Success = false, Message = "Error fetching earnings", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
    }
}
