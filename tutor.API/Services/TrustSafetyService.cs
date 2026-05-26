using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class TrustSafetyService : ITrustSafetyService
    {
        private readonly GeneralFunctions _gf;

        public TrustSafetyService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<TrustSafetyResponse>> GetTrustSafety(int tutorId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "TutorID", tutorId } };
                return await _gf.ExecuteReaderAndParseAsync<TrustSafetyResponse>("USP_TrustSafety_GetByTutorId", parameters);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<TrustSafetyResponse>
                {
                    Success = false,
                    Message = "Error fetching Trust & Safety details",
                    Errors = new List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }

        public async Task<ApiResponseModel<object>> ReportIssue(TSReportInput input)
        {
            try
            {
                var parameters = new Dictionary<string, object> 
                { 
                    { "JsonData", System.Text.Json.JsonSerializer.Serialize(input) } 
                };
                return await _gf.ExecuteReaderAndParseAsync<object>("USP_TrustSafety_ReportIssue", parameters);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object>
                {
                    Success = false,
                    Message = "Error reporting issue",
                    Errors = new List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }

        public async Task<ApiResponseModel<object>> AppealStrike(TSAppealInput input)
        {
            try
            {
                var parameters = new Dictionary<string, object> 
                { 
                    { "JsonData", System.Text.Json.JsonSerializer.Serialize(input) } 
                };
                return await _gf.ExecuteReaderAndParseAsync<object>("USP_TrustSafety_AppealStrike", parameters);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object>
                {
                    Success = false,
                    Message = "Error appealing strike",
                    Errors = new List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }
    }
}
