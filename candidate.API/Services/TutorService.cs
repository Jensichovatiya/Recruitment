using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;
using candidate.API.Helper;
using candidate.API.Interface;
using candidate.API.Models;

namespace candidate.API.Services
{
    public class TutorService : ITutorService
    {
        private readonly GeneralFunctions _gf;

        public TutorService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<PublicTutorProfileDto>> GetTutorProfileByHandle(string handle)
        {
            try
            {
                string query = $"EXEC USP_TutorProfile_GetByHandle @Handle=N'{handle.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<PublicTutorProfileDto> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                if (statusCode != 200 || ds.Tables.Count < 2)
                {
                    return new ApiResponseModel<PublicTutorProfileDto>
                    {
                        Success = false,
                        Message = message,
                        StatusCode = statusCode
                    };
                }

                var profileRow = ds.Tables[1].Rows[0];
                var profile = DataRowToObject.CreateItemFromRow<PublicTutorProfileDto>(profileRow);
                
                if (profileRow.Table.Columns.Contains("Expertise") && profileRow["Expertise"] != DBNull.Value)
                {
                    profile.Expertise = profileRow["Expertise"].ToString();
                }

                string spokenLanguages = profileRow["SpokenLanguages"]?.ToString() ?? "";
                profile.Languages = string.IsNullOrWhiteSpace(spokenLanguages) 
                    ? new string[0] 
                    : spokenLanguages.Split(new[] { ',' }, StringSplitOptions.RemoveEmptyEntries)
                        .Select(l => l.Trim()).ToArray();

                var badgesList = new System.Collections.Generic.List<string>();
                bool expertVerified = false;
                bool identityVerified = false;
                bool emailVerified = false;
                bool phoneVerified = false;
                
                if (profileRow.Table.Columns.Contains("ExpertVerified") && profileRow["ExpertVerified"] != DBNull.Value) 
                    expertVerified = Convert.ToBoolean(profileRow["ExpertVerified"]);
                if (profileRow.Table.Columns.Contains("IdentityVerified") && profileRow["IdentityVerified"] != DBNull.Value) 
                    identityVerified = Convert.ToBoolean(profileRow["IdentityVerified"]);
                if (profileRow.Table.Columns.Contains("EmailVerified") && profileRow["EmailVerified"] != DBNull.Value) 
                    emailVerified = Convert.ToBoolean(profileRow["EmailVerified"]);
                if (profileRow.Table.Columns.Contains("PhoneVerified") && profileRow["PhoneVerified"] != DBNull.Value) 
                    phoneVerified = Convert.ToBoolean(profileRow["PhoneVerified"]);

                if (expertVerified) badgesList.Add("Expert reviewer");
                if (identityVerified) badgesList.Add("Identity verified");
                if (emailVerified) badgesList.Add("Email verified");
                if (phoneVerified) badgesList.Add("Phone verified");

                profile.Badges = badgesList.ToArray();
                
                if (ds.Tables.Count > 2)
                {
                    profile.Courses = DataRowToObject.CreateListFromTable<PublicTutorCourseDto>(ds.Tables[2]);
                }
                
                if (ds.Tables.Count > 3)
                {
                    profile.ReviewsList = DataRowToObject.CreateListFromTable<PublicReviewDto>(ds.Tables[3]);
                }

                return new ApiResponseModel<PublicTutorProfileDto>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = profile
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<PublicTutorProfileDto> { Success = false, Message = "Error fetching tutor profile", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
    }
}
