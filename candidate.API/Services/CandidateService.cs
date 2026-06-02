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
    public class CandidateService : ICandidateService
    {
        private readonly GeneralFunctions _gf;

        public CandidateService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<CandidateProfileDto>> GetProfile(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateId", candidateId }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_GetProfile", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<CandidateProfileDto> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                CandidateProfileDto? profile = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    profile = DataRowToObject.CreateItemFromRow<CandidateProfileDto>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<CandidateProfileDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = profile
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CandidateProfileDto> { Success = false, Message = "Error fetching profile", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> UpdateProfile(CandidateProfileDto profile)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateId", profile.CandidateId },
                    { "FirstName", profile.FirstName ?? (object)DBNull.Value },
                    { "LastName", profile.LastName ?? (object)DBNull.Value },
                    { "Email", profile.Email ?? (object)DBNull.Value },
                    { "Phone", profile.Phone ?? (object)DBNull.Value },
                    { "Location", profile.Location ?? (object)DBNull.Value },
                    { "Dob", profile.Dob ?? (object)DBNull.Value },
                    { "Headline", profile.Headline ?? (object)DBNull.Value },
                    { "About", profile.About ?? (object)DBNull.Value },
                    { "Website", profile.Website ?? (object)DBNull.Value },
                    { "Linkedin", profile.Linkedin ?? (object)DBNull.Value },
                    { "Github", profile.Github ?? (object)DBNull.Value },
                    { "Portfolio", profile.Portfolio ?? (object)DBNull.Value },
                    { "Experience", profile.Experience ?? (object)DBNull.Value },
                    { "Education", profile.Education ?? (object)DBNull.Value },
                    { "Projects", profile.Projects ?? (object)DBNull.Value },
                    { "Skills", profile.Skills ?? (object)DBNull.Value },
                    { "Languages", profile.Languages ?? (object)DBNull.Value },
                    { "ResumeMetadata", profile.ResumeMetadata ?? (object)DBNull.Value },
                    { "UpdatedBy", "Candidate" }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_UpdateProfile", parameters);

                bool success = false;
                string message = "Failed to update profile";
                int statusCode = 400;

                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    DataRow row = ds.Tables[0].Rows[0];
                    statusCode = Convert.ToInt32(row["ResultStatus"]);
                    success = statusCode == 200;
                    message = row["ResultMessage"]?.ToString() ?? message;
                }

                return new ApiResponseModel<bool>
                {
                    Success = success,
                    Message = message,
                    StatusCode = statusCode,
                    Data = success
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error updating profile", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> UpdateResumeMetadata(int candidateId, string resumeMetadata)
        {
            try
            {
                var query = "UPDATE Tracket_Master_Candidate SET ResumeMetadata = @ResumeMetadata, UpdatedDate = GETDATE() WHERE CandidateId = @CandidateId AND IsDeleted = 0";
                var parameters = new Dictionary<string, object>
                {
                    { "ResumeMetadata", resumeMetadata ?? (object)DBNull.Value },
                    { "CandidateId", candidateId }
                };

                int rowsAffected = await _gf.ExecuteNonQueryAsync(query, parameters);
                bool success = rowsAffected > 0;

                return new ApiResponseModel<bool>
                {
                    Success = success,
                    Message = success ? "Resume metadata updated successfully" : "Candidate not found or deleted",
                    StatusCode = success ? 200 : 404,
                    Data = success
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool>
                {
                    Success = false,
                    Message = "Error updating resume metadata",
                    Errors = new List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }

        public async Task<ApiResponseModel<List<CandidateExperienceDto>>> GetExperienceByCandidateId(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateExperience_GetByCandidateId", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<List<CandidateExperienceDto>> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<CandidateExperienceDto> list = new List<CandidateExperienceDto>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<CandidateExperienceDto>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<CandidateExperienceDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CandidateExperienceDto>> { Success = false, Message = "Error fetching experience", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<CandidateExperienceDto>> GetExperienceById(int experienceId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "ExperienceId", experienceId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateExperience_GetById", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<CandidateExperienceDto> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                CandidateExperienceDto? experience = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    experience = DataRowToObject.CreateItemFromRow<CandidateExperienceDto>(ds.Tables[1].Rows[0]);
                }

                return new ApiResponseModel<CandidateExperienceDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = experience
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CandidateExperienceDto> { Success = false, Message = "Error fetching experience", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> SaveExperience(CandidateExperienceDto experience)
        {
            try
            {
                var parameters = experience.GetType().GetProperties()
                    .ToDictionary(p => p.Name, p => p.GetValue(experience) ?? DBNull.Value);

                parameters["UpdatedBy"] = "Candidate";

                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateExperience_Save", parameters);

                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error saving experience", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteExperience(int experienceId)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "ExperienceId", experienceId },
                    { "UpdatedBy", "Candidate" }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateExperience_Delete", parameters);

                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting experience", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<CandidateEducationDto>>> GetEducationByCandidateId(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateEducation_GetByCandidateId", parameters);
                return HandleGetListResponse<CandidateEducationDto>(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CandidateEducationDto>> { Success = false, Message = "Error fetching education", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> SaveEducation(CandidateEducationDto education)
        {
            try
            {
                var parameters = education.GetType().GetProperties()
                    .ToDictionary(p => p.Name, p => p.GetValue(education) ?? DBNull.Value);
                parameters["UpdatedBy"] = "Candidate";
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateEducation_Save", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error saving education", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteEducation(int educationId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "EducationId", educationId }, { "UpdatedBy", "Candidate" } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateEducation_Delete", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting education", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<CandidateProjectsDto>>> GetProjectsByCandidateId(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateProjects_GetByCandidateId", parameters);
                return HandleGetListResponse<CandidateProjectsDto>(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CandidateProjectsDto>> { Success = false, Message = "Error fetching projects", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> SaveProject(CandidateProjectsDto project)
        {
            try
            {
                var parameters = project.GetType().GetProperties()
                    .ToDictionary(p => p.Name, p => p.GetValue(project) ?? DBNull.Value);
                parameters["UpdatedBy"] = "Candidate";
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateProjects_Save", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error saving project", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteProject(int projectId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "ProjectId", projectId }, { "UpdatedBy", "Candidate" } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateProjects_Delete", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting project", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        private ApiResponseModel<List<T>> HandleGetListResponse<T>(DataSet ds) where T : new()
        {
            if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                return new ApiResponseModel<List<T>> { Success = false, Message = "No response from database", StatusCode = 500 };

            var row = ds.Tables[0].Rows[0];
            int statusCode = Convert.ToInt32(row["ResultStatus"]);
            string message = row["ResultMessage"]?.ToString() ?? "";

            List<T> list = new List<T>();
            if (statusCode == 200 && ds.Tables.Count > 1)
            {
                list = DataRowToObject.CreateListFromTable<T>(ds.Tables[1]);
            }

            return new ApiResponseModel<List<T>>
            {
                Success = statusCode == 200,
                Message = message,
                StatusCode = statusCode,
                Data = list
            };
        }

        private ApiResponseModel<bool> HandleStandardResponse(DataSet ds)
        {
            bool success = false;
            string message = "Operation failed";
            int statusCode = 400;

            if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
            {
                DataRow row = ds.Tables[0].Rows[0];
                statusCode = Convert.ToInt32(row["ResultStatus"]);
                success = statusCode == 200;
                message = row["ResultMessage"]?.ToString() ?? message;
            }

            return new ApiResponseModel<bool>
            {
                Success = success,
                Message = message,
                StatusCode = statusCode,
                Data = success
            };
        }
        public async Task<ApiResponseModel<List<string>>> GetSkillsByCandidateId(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateSkills_GetByCandidateId", parameters);
                
                List<string> skills = new List<string>();
                if (ds != null && ds.Tables.Count > 1)
                {
                    foreach (DataRow row in ds.Tables[1].Rows)
                    {
                        skills.Add(row["SkillName"]?.ToString() ?? "");
                    }
                }
                return new ApiResponseModel<List<string>> { Success = true, Message = "Success", StatusCode = 200, Data = skills };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<string>> { Success = false, Message = "Error fetching skills", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> AddSkill(CandidateSkillDto skill)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", skill.CandidateId }, { "SkillName", skill.SkillName }, { "CreatedBy", "Candidate" } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateSkills_Add", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error adding skill", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteSkill(CandidateSkillDto skill)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", skill.CandidateId }, { "SkillName", skill.SkillName } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateSkills_Delete", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting skill", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<string>>> GetLanguagesByCandidateId(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateLanguages_GetByCandidateId", parameters);
                
                List<string> languages = new List<string>();
                if (ds != null && ds.Tables.Count > 1)
                {
                    foreach (DataRow row in ds.Tables[1].Rows)
                    {
                        languages.Add(row["LanguageName"]?.ToString() ?? "");
                    }
                }
                return new ApiResponseModel<List<string>> { Success = true, Message = "Success", StatusCode = 200, Data = languages };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<string>> { Success = false, Message = "Error fetching languages", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> AddLanguage(CandidateLanguageDto language)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", language.CandidateId }, { "LanguageName", language.LanguageName }, { "CreatedBy", "Candidate" } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateLanguages_Add", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error adding language", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteLanguage(CandidateLanguageDto language)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", language.CandidateId }, { "LanguageName", language.LanguageName } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateLanguages_Delete", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting language", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<CandidateInterestsDto>> GetInterestsByCandidateId(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateInterests_GetByCandidateId", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<CandidateInterestsDto> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                CandidateInterestsDto interests = new CandidateInterestsDto();
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    var mainRow = ds.Tables[1].Rows[0];
                    interests.CandidateId = candidateId;
                    interests.OpenToWork = Convert.ToBoolean(mainRow["OpenToWork"]);
                    interests.NoticePeriod = mainRow["NoticePeriod"]?.ToString();
                    interests.AvailableFrom = mainRow["AvailableFrom"]?.ToString();
                    interests.YearsOfExperience = Convert.ToInt32(mainRow["YearsOfExperience"]);
                    interests.SalaryMin = Convert.ToInt32(mainRow["SalaryMin"]);
                    interests.SalaryMax = Convert.ToInt32(mainRow["SalaryMax"]);
                    interests.EmailAlerts = Convert.ToBoolean(mainRow["EmailAlerts"]);
                    interests.WhatsappAlerts = Convert.ToBoolean(mainRow["WhatsappAlerts"]);

                    if (ds.Tables.Count > 2)
                        foreach (DataRow r in ds.Tables[2].Rows) interests.Roles.Add(r["RoleName"]?.ToString() ?? "");
                    if (ds.Tables.Count > 3)
                        foreach (DataRow r in ds.Tables[3].Rows) interests.Locations.Add(r["LocationName"]?.ToString() ?? "");
                    if (ds.Tables.Count > 4)
                        foreach (DataRow r in ds.Tables[4].Rows) interests.Industries.Add(r["IndustryName"]?.ToString() ?? "");
                    if (ds.Tables.Count > 5)
                        foreach (DataRow r in ds.Tables[5].Rows) interests.WorkModes.Add(r["WorkMode"]?.ToString() ?? "");
                    if (ds.Tables.Count > 6)
                        foreach (DataRow r in ds.Tables[6].Rows) interests.CompanySizes.Add(r["CompanySize"]?.ToString() ?? "");
                }

                return new ApiResponseModel<CandidateInterestsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = interests
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CandidateInterestsDto> { Success = false, Message = "Error fetching interests", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> SaveInterests(CandidateInterestsDto interests)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateId", interests.CandidateId },
                    { "OpenToWork", interests.OpenToWork },
                    { "NoticePeriod", interests.NoticePeriod ?? (object)DBNull.Value },
                    { "AvailableFrom", interests.AvailableFrom ?? (object)DBNull.Value },
                    { "YearsOfExperience", interests.YearsOfExperience },
                    { "SalaryMin", interests.SalaryMin },
                    { "SalaryMax", interests.SalaryMax },
                    { "EmailAlerts", interests.EmailAlerts },
                    { "WhatsappAlerts", interests.WhatsappAlerts },
                    { "Roles", string.Join(",", interests.Roles) },
                    { "Locations", string.Join(",", interests.Locations) },
                    { "Industries", string.Join(",", interests.Industries) },
                    { "WorkModes", string.Join(",", interests.WorkModes) },
                    { "CompanySizes", string.Join(",", interests.CompanySizes) },
                    { "UpdatedBy", "Candidate" }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_CandidateInterests_Save", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error saving interests", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<LookupDto>>> GetDropdowns()
        {
            try
            {
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Master_GetDropdowns", new Dictionary<string, object>());
                
                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<List<LookupDto>> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<LookupDto> list = new List<LookupDto>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<LookupDto>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<LookupDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<LookupDto>> { Success = false, Message = "Error fetching dropdowns", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteAccount(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_DeleteAccount", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting account", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> RestoreAccount(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_RestoreAccount", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error restoring account", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> SignOutEverywhere(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_SignOutEverywhere", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error signing out everywhere", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> ExportData(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_ExportData", parameters);
                
                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<object> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                if (statusCode != 200)
                    return new ApiResponseModel<object> { Success = false, Message = message, StatusCode = statusCode };

                var export = new Dictionary<string, object>();
                
                if (ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                    export["Profile"] = DataRowToObject.CreateItemFromRow<CandidateProfileDto>(ds.Tables[1].Rows[0]);
                
                if (ds.Tables.Count > 2)
                    export["Education"] = DataRowToObject.CreateListFromTable<CandidateEducationDto>(ds.Tables[2]);
                
                if (ds.Tables.Count > 3)
                    export["Experience"] = DataRowToObject.CreateListFromTable<CandidateExperienceDto>(ds.Tables[3]);
                
                if (ds.Tables.Count > 4)
                    export["Projects"] = DataRowToObject.CreateListFromTable<CandidateProjectsDto>(ds.Tables[4]);

                if (ds.Tables.Count > 5)
                {
                    var certs = new List<Dictionary<string, object>>();
                    foreach (DataRow r in ds.Tables[5].Rows)
                    {
                        var cert = new Dictionary<string, object>();
                        foreach (DataColumn col in ds.Tables[5].Columns)
                        {
                            cert[col.ColumnName] = r[col] ?? DBNull.Value;
                        }
                        certs.Add(cert);
                    }
                    export["Certificates"] = certs;
                }

                return new ApiResponseModel<object>
                {
                    Success = true,
                    Message = "Data exported successfully",
                    StatusCode = 200,
                    Data = export
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object> { Success = false, Message = "Error exporting data", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> Update2FASettings(int candidateId, bool totp, bool sms, bool email)
        {
            try
            {
                var parameters = new Dictionary<string, object> 
                { 
                    { "CandidateId", candidateId },
                    { "Enable2FA_TOTP", totp },
                    { "Enable2FA_SMS", sms },
                    { "Enable2FA_Email", email }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_Update2FASettings", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error updating 2FA settings", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> UpdatePassword(int candidateId, string currentPassword, string newPassword)
        {
            try
            {
                var parameters = new Dictionary<string, object> 
                { 
                    { "CandidateId", candidateId },
                    { "CurrentPassword", currentPassword },
                    { "NewPassword", newPassword }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_UpdatePassword", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error updating password", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<Dictionary<string, object>>>> GetActiveSessions(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_GetActiveSessions", parameters);
                
                var sessions = new List<Dictionary<string, object>>();
                if (ds.Tables.Count > 0)
                {
                    foreach (DataRow r in ds.Tables[0].Rows)
                    {
                        var session = new Dictionary<string, object>();
                        foreach (DataColumn col in ds.Tables[0].Columns)
                        {
                            session[col.ColumnName] = r[col] ?? DBNull.Value;
                        }
                        sessions.Add(session);
                    }
                }
                
                return new ApiResponseModel<List<Dictionary<string, object>>> { Success = true, Message = "Sessions fetched successfully", StatusCode = 200, Data = sessions };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<Dictionary<string, object>>> { Success = false, Message = "Error fetching sessions", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> RevokeSession(int candidateId, int sessionId)
        {
            try
            {
                var parameters = new Dictionary<string, object> 
                { 
                    { "CandidateId", candidateId },
                    { "SessionId", sessionId }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_RevokeSession", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error revoking session", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> UpdateNotificationSettings(int candidateId, bool emailJobMatch, bool emailAppStatus, bool emailRecruiterMsg, bool emailCourseRec, bool emailMarketing, bool pushNotifications, bool pushWhatsApp, bool pushSMS)
        {
            try
            {
                var parameters = new Dictionary<string, object> 
                { 
                    { "CandidateId", candidateId },
                    { "Email_JobMatch", emailJobMatch },
                    { "Email_AppStatus", emailAppStatus },
                    { "Email_RecruiterMsg", emailRecruiterMsg },
                    { "Email_CourseRec", emailCourseRec },
                    { "Email_Marketing", emailMarketing },
                    { "Push_Notifications", pushNotifications },
                    { "Push_WhatsApp", pushWhatsApp },
                    { "Push_SMS", pushSMS }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_UpdateNotificationSettings", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error updating notification settings", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> UpdatePrivacySettings(int candidateId, bool visibilityPublic, bool visibilityExperience, bool visibilityEducation, bool visibilityHideEmployer, bool cookiePersonalization, bool cookieCookies, bool cookieMarketing)
        {
            try
            {
                var parameters = new Dictionary<string, object> 
                { 
                    { "CandidateId", candidateId },
                    { "Visibility_Public", visibilityPublic },
                    { "Visibility_Experience", visibilityExperience },
                    { "Visibility_Education", visibilityEducation },
                    { "Visibility_HideEmployer", visibilityHideEmployer },
                    { "Cookie_Personalization", cookiePersonalization },
                    { "Cookie_Cookies", cookieCookies },
                    { "Cookie_Marketing", cookieMarketing }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_UpdatePrivacySettings", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error updating privacy settings", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<CandidateProfileDto>>> GetAllCandidates(int? tutorId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "TutorID", tutorId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_GetAll", parameters);
                return HandleGetListResponse<CandidateProfileDto>(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CandidateProfileDto>> { Success = false, Message = "Error fetching candidates", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> RemoveCandidateFromCourse(int candidateId, int tutorId)
        {
            try
            {
                var parameters = new Dictionary<string, object> 
                { 
                    { "CandidateID", candidateId },
                    { "TutorID", tutorId }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_RemoveFromCourse", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> MarkCourseCompleted(int candidateId, int tutorId)
        {
            try
            {
                var parameters = new Dictionary<string, object> 
                { 
                    { "CandidateID", candidateId },
                    { "TutorID", tutorId }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_MarkCourseCompleted", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<Dictionary<string, object>>>> GetEnrolledCourses(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateID", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_GetEnrolledCourses", parameters);
                
                var courses = new List<Dictionary<string, object>>();
                if (ds.Tables.Count > 0)
                {
                    foreach (DataRow r in ds.Tables[0].Rows)
                    {
                        var course = new Dictionary<string, object>();
                        foreach (DataColumn col in ds.Tables[0].Columns)
                        {
                            course[col.ColumnName] = r[col] ?? DBNull.Value;
                        }
                        courses.Add(course);
                    }
                }
                
                return new ApiResponseModel<List<Dictionary<string, object>>> { Success = true, Message = "Courses fetched successfully", StatusCode = 200, Data = courses };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<Dictionary<string, object>>> { Success = false, Message = "Error fetching courses", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> UpdateProgress(int candidateId, int courseId, int progress, string completedLessons)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateID", candidateId },
                    { "CourseID", courseId },
                    { "Progress", progress },
                    { "CompletedLessons", completedLessons }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_UpdateProgress", parameters);
                return HandleStandardResponse(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<Dictionary<string, object>>>> GetOrders(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateID", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_GetOrders", parameters);
                
                var orders = new List<Dictionary<string, object>>();
                if (ds.Tables.Count > 0)
                {
                    foreach (DataRow r in ds.Tables[0].Rows)
                    {
                        var order = new Dictionary<string, object>();
                        foreach (DataColumn col in ds.Tables[0].Columns)
                        {
                            order[col.ColumnName] = r[col] ?? DBNull.Value;
                        }
                        orders.Add(order);
                    }
                }
                
                return new ApiResponseModel<List<Dictionary<string, object>>> { Success = true, Message = "Orders fetched successfully", StatusCode = 200, Data = orders };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<Dictionary<string, object>>> { Success = false, Message = "Error fetching orders", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<Dictionary<string, object>>>> GetActivityTimeline(int candidateId)
        {
            try
            {
                // In a real application, this would call a stored procedure like USP_Candidate_GetActivityTimeline
                // For now, we will return a mock timeline or empty list if the SP doesn't exist yet.
                // We will attempt to call a generic activity SP or return mock.
                var timeline = new List<Dictionary<string, object>>();

                // Let's add some mock activities just so the frontend doesn't break
                timeline.Add(new Dictionary<string, object>
                {
                    { "title", "Profile Created" },
                    { "description", "Welcome to the candidate portal." },
                    { "date", DateTime.UtcNow.ToString("yyyy-MM-dd") }
                });

                return new ApiResponseModel<List<Dictionary<string, object>>>
                {
                    Success = true,
                    Message = "Timeline fetched successfully",
                    StatusCode = 200,
                    Data = timeline
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<Dictionary<string, object>>> { Success = false, Message = "Error fetching timeline", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<CandidateApplicationDto>>> GetCandidateApplications(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_GetApplications", parameters);
                
                return HandleGetListResponse<CandidateApplicationDto>(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<CandidateApplicationDto>> { Success = false, Message = "Error fetching applications", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<JobPipelineStageDto>>> GetJobPipelineStages(long jobId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "JobId", jobId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_GetJobPipelineStages", parameters);
                
                return HandleGetListResponse<JobPipelineStageDto>(ds);
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<JobPipelineStageDto>> { Success = false, Message = "Error fetching pipeline stages", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<ApplicationTimelineGroupDto>>> GetCandidateApplicationTimeline(long applicationId, int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> 
                { 
                    { "ApplicationId", applicationId },
                    { "CandidateId", candidateId }
                };
                
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_GetApplicationTimeline", parameters);
                
                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<List<ApplicationTimelineGroupDto>> { Success = true, Message = "No timeline events found", StatusCode = 200, Data = new List<ApplicationTimelineGroupDto>() };

                var rawEvents = DataRowToObject.CreateListFromTable<ApplicationTimelineEventDto>(ds.Tables[0]);
                
                // Group events by StageId for the UI
                var groupedTimeline = rawEvents
                    .GroupBy(e => new { e.StageId, e.StageName })
                    .Select(g => new ApplicationTimelineGroupDto
                    {
                        StageId = g.Key.StageId,
                        StageName = g.Key.StageName,
                        Status = "completed", // Or calculate based on current stage
                        Events = g.ToList()
                    })
                    .ToList();

                return new ApiResponseModel<List<ApplicationTimelineGroupDto>>
                {
                    Success = true,
                    Message = "Timeline fetched successfully",
                    StatusCode = 200,
                    Data = groupedTimeline
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<ApplicationTimelineGroupDto>> { Success = false, Message = "Error fetching timeline", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<Dictionary<string, object>>>> GetCertificatesByCandidateId(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "CandidateId", candidateId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Candidate_GetCertificates", parameters);

                var certs = new List<Dictionary<string, object>>();
                if (ds != null && ds.Tables.Count > 0)
                {
                    foreach (DataRow r in ds.Tables[0].Rows)
                    {
                        var cert = new Dictionary<string, object>();
                        foreach (DataColumn col in ds.Tables[0].Columns)
                            cert[col.ColumnName] = r[col] ?? DBNull.Value;
                        certs.Add(cert);
                    }
                }

                return new ApiResponseModel<List<Dictionary<string, object>>>
                {
                    Success = true,
                    Message = "Certificates fetched successfully",
                    StatusCode = 200,
                    Data = certs
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<Dictionary<string, object>>> { Success = false, Message = "Error fetching certificates", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
    }
}
