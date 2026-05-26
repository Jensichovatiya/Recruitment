using System;
using System.Collections.Generic;
using System.Data;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class OnboardingService : IOnboardingService
    {
        private readonly GeneralFunctions _gf;

        public OnboardingService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<OnboardingContent>> GetOnboardingContent()
        {
            try
            {
                string query = "EXEC USP_Onboarding_GetContent";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                var content = new OnboardingContent();

                if (ds != null && ds.Tables.Count > 0)
                {
                    // Table 0: Config
                    if (ds.Tables[0].Rows.Count > 0)
                    {
                        content.Config = DataRowToObject.CreateItemFromRow<OnboardingConfig>(ds.Tables[0].Rows[0]);
                    }

                    // Table 1: Features
                    if (ds.Tables.Count > 1)
                    {
                        content.Features = DataRowToObject.CreateListFromTable<OnboardingFeature>(ds.Tables[1]);
                    }
                }

                return new ApiResponseModel<OnboardingContent>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = content
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<OnboardingContent> { Success = false, Message = "Error fetching onboarding content", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
    }
}
