using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class TutorSettingsService : ITutorSettingsService
    {
        private readonly GeneralFunctions _gf;

        public TutorSettingsService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<TutorSettingsDto>> GetByTutorIdAsync(int tutorId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "TutorID", tutorId } };
                return await _gf.ExecuteReaderAndParseAsync<TutorSettingsDto>("USP_TutorSettings_GetByTutorId", parameters);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<TutorSettingsDto>
                {
                    Success = false,
                    Message = "Error fetching Tutor settings",
                    Errors = new List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }

        public async Task<ApiResponseModel<int>> UpdateSettingsAsync(object settings)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "JsonData", System.Text.Json.JsonSerializer.Serialize(settings) }
                };
                return await _gf.ExecuteReaderAndParseAsync<int>("USP_TutorSettings_Update", parameters);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<int>
                {
                    Success = false,
                    Message = "Error updating Tutor settings",
                    Errors = new List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }
    }
}
