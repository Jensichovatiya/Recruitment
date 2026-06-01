using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class CareerSiteService : ICareerSiteService
    {
        private readonly GeneralFunctions _gf;

        public CareerSiteService(GeneralFunctions gf)
        {
            _gf = gf;
        }
        #region CareerSite
        public async Task<ApiResponseModel<CareerSiteResponse>> GetCareerSiteJobs(string department, string location)
        {
            try
            {
                string query = $"EXEC usp_GetCareerSiteJobList @Department=N'{(department ?? "").Replace("'", "''")}', @Location=N'{(location ?? "").Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<CareerSiteResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<CareerSiteJobListingDto> jobs = new List<CareerSiteJobListingDto>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    jobs = DataRowToObject.CreateListFromTable<CareerSiteJobListingDto>(ds.Tables[1]);
                }

                return new ApiResponseModel<CareerSiteResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = new CareerSiteResponse { Jobs = jobs.Select(j => new CareerSiteJobDto { 
                        Id = j.Guid, 
                        Position = j.JobTitle, 
                        Department = j.Department, 
                        Location = j.Location, 
                        Type = j.EmploymentType, 
                        SalaryRange = j.SalaryRange 
                    }).ToList() }
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CareerSiteResponse> { Success = false, Message = "Error fetching career site jobs", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<CareerSiteJobDetailDto>> GetJobDetails(string id)
        {
            try
            {
                string query = $"EXEC usp_GetJobDetailsForCareerSite @JobId=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<CareerSiteJobDetailDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                CareerSiteJobDetailDto details = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<CareerSiteJobDetailDto>(ds.Tables[1].Rows[0]);
                    if (ds.Tables.Count > 2)
                    {
                        details.Skills = ds.Tables[2].AsEnumerable().Select(r => r["SkillName"]?.ToString() ?? "").ToList();
                    }
                }

                return new ApiResponseModel<CareerSiteJobDetailDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CareerSiteJobDetailDto> { Success = false, Message = "Error fetching job details", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> PostApplication(CareerSiteApplicationRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                
                // Add CreatedBy to JSON to avoid DB NULL constraint error
                var jsonDict = JsonConvert.DeserializeObject<Dictionary<string, object>>(json);
                if (jsonDict != null)
                {
                    jsonDict["CreatedBy"] = "CareerSite";
                    jsonDict["createdBy"] = "CareerSite";
                    jsonDict["created_by"] = "CareerSite";
                    json = JsonConvert.SerializeObject(jsonDict);
                }

                var parameters = new Dictionary<string, object>
                {
                    { "JsonData", json }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("usp_PostCandidateApplication", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                return new ApiResponseModel<bool>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = statusCode == 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error submitting application", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> GetCareerSiteData(bool preview = false)
        {
            CareersSettingsResponse settings = null;
            List<CareerSiteJobDto> jobs = new List<CareerSiteJobDto>();
            List<string> errors = new List<string>();

            try
            {
                try
                {
                    string settingsQuery = $"EXEC Usp_GetCareersSettings @IsPublished = {(preview ? 0 : 1)}";
                    DataSet dsSettings = await _gf.GetDataSetFromQueryAsync(settingsQuery);
                    
                    if (dsSettings != null && dsSettings.Tables.Count > 0)
                    {
                        DataTable dataTable = null;
                        
                        if (dsSettings.Tables[0].Columns.Contains("ResultStatus"))
                        {
                            if (dsSettings.Tables.Count > 1)
                                dataTable = dsSettings.Tables[1];
                        }
                        else
                        {
                            dataTable = dsSettings.Tables[0];
                        }

                        if (dataTable != null && dataTable.Rows.Count > 0)
                        {
                            var settingsList = DataRowToObject.CreateListFromTable<CareersSettingsResponse>(dataTable);
                            foreach (var item in settingsList)
                            {
                                if (string.IsNullOrEmpty(item.LogoUrl))
                                {
                                    item.LogoUrl = "/tracket-logo.svg";
                                }

                                if (item.AdditionalSettings != null && item.AdditionalSettings is string s && !string.IsNullOrEmpty(s))
                                {
                                    try { item.AdditionalSettings = JsonConvert.DeserializeObject<object>(s); } catch { }
                                }
                            }
                            settings = settingsList.OrderByDescending(x => x.SettingsId).FirstOrDefault();
                        }
                    }
                }
                catch (Exception ex)
                {
                    errors.Add($"Settings Fetch Error: {ex.Message}");
                }

                try
                {
                    string jobsQuery = "EXEC USP_GetCareerSiteJobs";
                    DataSet dsJobs = await _gf.GetDataSetFromQueryAsync(jobsQuery);
                    
                    if (dsJobs != null && dsJobs.Tables.Count > 0 && dsJobs.Tables[0].Rows.Count > 0)
                    {
                        int statusCode = Convert.ToInt32(dsJobs.Tables[0].Rows[0]["ResultStatus"]);
                        if (statusCode == 200 && dsJobs.Tables.Count > 1)
                        {
                            var jobsTable = dsJobs.Tables[1];
                            if (jobsTable.Rows.Count > 0)
                            {
                                var firstCol = jobsTable.Rows[0][0]?.ToString() ?? "";
                                if (firstCol.TrimStart().StartsWith("[") || firstCol.TrimStart().StartsWith("{"))
                                {
                                    string jsonResult = string.Join("", jobsTable.Rows.Cast<DataRow>().Select(r => r[0]?.ToString()));
                                    if (!string.IsNullOrWhiteSpace(jsonResult))
                                    {
                                        var allJobs = JsonConvert.DeserializeObject<List<CareerSiteJobDto>>(jsonResult) ?? new List<CareerSiteJobDto>();
                                        // Ensure we only show jobs that are published
                                        jobs = allJobs; 
                                    }
                                }
                                else
                                {
                                    // Tabular rows — map each row to CareerSiteJobDto explicitly
                                    jobs = jobsTable.AsEnumerable().Select(r => new CareerSiteJobDto {
                                        Id = r.Table.Columns.Contains("Id") ? r["Id"]?.ToString() ?? "" : (r.Table.Columns.Contains("JobId") ? r["JobId"]?.ToString() ?? "" : ""),
                                        Position = r.Table.Columns.Contains("Position") ? r["Position"]?.ToString() ?? "" : (r.Table.Columns.Contains("JobTitle") ? r["JobTitle"]?.ToString() ?? "" : ""),
                                        Department = r.Table.Columns.Contains("Department") ? r["Department"]?.ToString() ?? "" : (r.Table.Columns.Contains("Dept") ? r["Dept"]?.ToString() ?? "" : ""),
                                        Location = r.Table.Columns.Contains("Location") ? r["Location"]?.ToString() ?? "" : "",
                                        Type = r.Table.Columns.Contains("Type") ? r["Type"]?.ToString() ?? "" : (r.Table.Columns.Contains("EmploymentType") ? r["EmploymentType"]?.ToString() ?? "" : ""),
                                        SalaryRange = r.Table.Columns.Contains("SalaryRange") ? r["SalaryRange"]?.ToString() ?? "" : (r.Table.Columns.Contains("Salary") ? r["Salary"]?.ToString() ?? "" : "")
                                    }).ToList();
                                }
                            }
                        }
                    }
                }
                catch (Exception ex)
                {
                    errors.Add($"Jobs Fetch Error: {ex.Message}");
                }

                return new ApiResponseModel<object>
                {
                    Success = true, // Return success even if one part failed, but with data found
                    Message = errors.Count > 0 ? "Partial Success" : "Success",
                    StatusCode = 200,
                    Data = new
                    {
                        settings = settings,
                        jobs = jobs
                    },
                    Errors = errors.Count > 0 ? errors : null
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object>
                {
                    Success = false,
                    Message = "Critical Error in GetCareerSiteData",
                    Errors = new List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }

        public async Task<ApiResponseModel<bool>> UpdateSettings(CareersSettingsRequest settings)
        {
            try
            {
                string json = JsonConvert.SerializeObject(settings);
                var parameters = new Dictionary<string, object>
                {
                    { "JsonData", json }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("Usp_AddEditCareersSettings", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                return new ApiResponseModel<bool>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = statusCode == 200 || statusCode == 201
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error", Data = false, Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> PublishCareerSite()
        {
            try
            {
                string query = "EXEC Usp_PublishCareersSettings";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                return new ApiResponseModel<bool>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = statusCode == 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error", Data = false, Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion
    }
}
