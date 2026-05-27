using System.Data;
using System.Threading.Tasks;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class EmployeeService : IEmployeeService
    {
        private readonly GeneralFunctions _gf;

        public EmployeeService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        #region employees

        public async Task<ApiResponseModel<List<EmployeeResponse>>> GetAllEmployees()
        {
            try
            {
                string query = "EXEC USP_GetAllEmployees";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<List<EmployeeResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                DataTable statusTable = ds.Tables[0];
                int statusCode = 200;
                string message = "Success";
                int totalRecords = 0;

                if (statusTable.Columns.Contains("ResultStatus") && statusTable.Rows.Count > 0)
                {
                    var row = statusTable.Rows[0];
                    statusCode = Convert.ToInt32(row["ResultStatus"]);
                    message = row["ResultMessage"]?.ToString() ?? "";
                    totalRecords = statusTable.Columns.Contains("TotalRecords") && row["TotalRecords"] != DBNull.Value 
                        ? Convert.ToInt32(row["TotalRecords"]) : 0;
                }

                List<EmployeeResponse> list = new List<EmployeeResponse>();
                if (statusCode == 200)
                {
                    // If Table 0 has actual data columns (more than just status/total), use it
                    if (statusTable.Columns.Count > 4) 
                    {
                        list = DataRowToObject.CreateListFromTable<EmployeeResponse>(statusTable);
                    }
                    // Otherwise use Table 1 if it exists
                    else if (ds.Tables.Count > 1)
                    {
                        list = DataRowToObject.CreateListFromTable<EmployeeResponse>(ds.Tables[1]);
                    }
                }

                return new ApiResponseModel<List<EmployeeResponse>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    Data = list,
                    StatusCode = statusCode,
                    TotalRecords = totalRecords > 0 ? totalRecords : list.Count
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<EmployeeResponse>> { Success = false, Message = "Error fetching employees", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<EmployeeResponse>> GetEmployeeById(string id)
        {
            try
            {
                string query = $"EXEC USP_GetEmployeeById @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<EmployeeResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var statusRow = ds.Tables[0].Rows.Count > 0 ? ds.Tables[0].Rows[0] : null;
                int statusCode = statusRow != null && ds.Tables[0].Columns.Contains("ResultStatus") ? Convert.ToInt32(statusRow["ResultStatus"]) : 200;
                string message = statusRow != null && ds.Tables[0].Columns.Contains("ResultMessage") ? statusRow["ResultMessage"]?.ToString() : "Success";

                if (statusCode != 200)
                {
                    return new ApiResponseModel<EmployeeResponse> { Success = false, Message = message, StatusCode = statusCode };
                }

                EmployeeResponse details = null;
                
                // My updated SP returns Basic Info in Table 1
                if (ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details = DataRowToObject.CreateItemFromRow<EmployeeResponse>(ds.Tables[1].Rows[0]);
                }
                // Fallback to Table 0 if it has employee data columns
                else if (ds.Tables[0].Columns.Count > 5)
                {
                    details = DataRowToObject.CreateItemFromRow<EmployeeResponse>(ds.Tables[0].Rows[0]);
                }

                return new ApiResponseModel<EmployeeResponse>
                {
                    Success = true,
                    Message = message,
                    Data = details,
                    StatusCode = 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<EmployeeResponse> { Success = false, Message = "Error fetching employee", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<EmployeeResponse>> AddEditEmployee(EmployeeRequest request, Microsoft.AspNetCore.Http.IFormFile profilePhoto = null, System.Collections.Generic.List<Microsoft.AspNetCore.Http.IFormFile> idProofs = null, Microsoft.AspNetCore.Http.IFormFile resume = null)
        {
            try
            {
                if (request.Documents == null) request.Documents = new List<EmployeeDocumentDto>();

                if (profilePhoto != null)
                {
                    var folderPath = System.IO.Path.Combine(System.IO.Directory.GetCurrentDirectory(), "wwwroot", "EmployeeProfile");
                    if (!System.IO.Directory.Exists(folderPath))
                        System.IO.Directory.CreateDirectory(folderPath);

                    var ext = System.IO.Path.GetExtension(profilePhoto.FileName);
                    var newFileName = "Profile_" + System.DateTime.Now.ToString("yyyyMMdd_HHmmss") + ext;
                    var filePath = System.IO.Path.Combine(folderPath, newFileName);

                    using (var fs = new System.IO.FileStream(filePath, System.IO.FileMode.Create))
                        await profilePhoto.CopyToAsync(fs);

                    request.ProfilePictureUrl = newFileName;
                }

                if (resume != null)
                {
                    var folderPath = System.IO.Path.Combine(System.IO.Directory.GetCurrentDirectory(), "wwwroot", "EmployeeDocuments");
                    if (!System.IO.Directory.Exists(folderPath)) System.IO.Directory.CreateDirectory(folderPath);

                    var ext = System.IO.Path.GetExtension(resume.FileName);
                    var newFileName = "Resume_" + System.DateTime.Now.ToString("yyyyMMdd_HHmmss") + ext;
                    var filePath = System.IO.Path.Combine(folderPath, newFileName);

                    using (var fs = new System.IO.FileStream(filePath, System.IO.FileMode.Create))
                        await resume.CopyToAsync(fs);

                    request.Documents.Add(new EmployeeDocumentDto { DocumentType = "Resume", DocumentUrl = newFileName });
                }

                if (idProofs != null && idProofs.Count > 0)
                {
                    var folderPath = System.IO.Path.Combine(System.IO.Directory.GetCurrentDirectory(), "wwwroot", "EmployeeDocuments");
                    if (!System.IO.Directory.Exists(folderPath)) System.IO.Directory.CreateDirectory(folderPath);

                    foreach(var idProof in idProofs)
                    {
                        var ext = System.IO.Path.GetExtension(idProof.FileName);
                        var newFileName = "IDProof_" + System.Guid.NewGuid().ToString().Substring(0,8) + "_" + System.DateTime.Now.ToString("yyyyMMdd_HHmmss") + ext;
                        var filePath = System.IO.Path.Combine(folderPath, newFileName);

                        using (var fs = new System.IO.FileStream(filePath, System.IO.FileMode.Create))
                            await idProof.CopyToAsync(fs);

                        request.Documents.Add(new EmployeeDocumentDto { DocumentType = "IDProof", DocumentUrl = newFileName });
                    }
                }

                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditEmployee @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<EmployeeResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = row.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(row["ResultStatus"]) : 200;
                string message = row.Table.Columns.Contains("ResultMessage") ? row["ResultMessage"]?.ToString() : "Success";

                EmployeeResponse data = null;
                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1)
                {
                    data = DataRowToObject.CreateListFromTable<EmployeeResponse>(ds.Tables[1]).FirstOrDefault();
                }
                else if ((statusCode == 200 || statusCode == 201) && ds.Tables[0].Columns.Count > 5)
                {
                    data = DataRowToObject.CreateItemFromRow<EmployeeResponse>(ds.Tables[0].Rows[0]);
                }

                return new ApiResponseModel<EmployeeResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<EmployeeResponse> { Success = false, Message = "Error saving employee", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteEmployee(string id)
        {
            try
            {
                string query = $"EXEC USP_DeleteEmployee @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", Data = false, StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = row.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(row["ResultStatus"]) : 200;
                string message = row.Table.Columns.Contains("ResultMessage") ? row["ResultMessage"]?.ToString() : "Success";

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

        public async Task<ApiResponseModel<EmploymentLookupsDto>> GetEmployeeEmploymentLookups()
        {
            try
            {
                string query = "EXEC usp_GetEmployeeEmploymentLookupsDDL";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<EmploymentLookupsDto> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                int statusCode = 200;
                string message = "Success";
                int tableStartIndex = 0;

                // Table 0: Status Info (Required for correct mapping)
                if (ds.Tables[0].Columns.Contains("ResultStatus"))
                {
                    var statusRow = ds.Tables[0].Rows[0];
                    statusCode = Convert.ToInt32(statusRow["ResultStatus"]);
                    message = statusRow["ResultMessage"]?.ToString() ?? "Success";
                    tableStartIndex = 1;
                }

                var lookups = new EmploymentLookupsDto();
                if (statusCode == 200 && ds.Tables.Count > tableStartIndex)
                {
                    lookups.Locations = ds.Tables.Count > tableStartIndex ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[tableStartIndex]) : new List<LookupItemDto>();
                    lookups.Departments = ds.Tables.Count > tableStartIndex + 1 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[tableStartIndex + 1]) : new List<LookupItemDto>();
                    lookups.Teams = ds.Tables.Count > tableStartIndex + 2 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[tableStartIndex + 2]) : new List<LookupItemDto>();
                    lookups.Designations = ds.Tables.Count > tableStartIndex + 3 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[tableStartIndex + 3]) : new List<LookupItemDto>();
                    lookups.EmploymentTypes = ds.Tables.Count > tableStartIndex + 4 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[tableStartIndex + 4]) : new List<LookupItemDto>();
                    lookups.Managers = ds.Tables.Count > tableStartIndex + 5 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[tableStartIndex + 5]) : new List<LookupItemDto>();
                    lookups.Statuses = ds.Tables.Count > tableStartIndex + 6 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[tableStartIndex + 6]) : new List<LookupItemDto>();
                }

                return new ApiResponseModel<EmploymentLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = lookups
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<EmploymentLookupsDto> { Success = false, Message = "Error fetching employee lookups", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<EmployeeDirectoryDto>>> GetEmployeeDirectory(string search, string team, int pageNumber, int pageSize, string id = null)
        {
            try
            {
                string sParam = string.IsNullOrWhiteSpace(search) ? "NULL" : $"N'{search.Replace("'", "''")}'";
                string tParam = string.IsNullOrWhiteSpace(team) ? "NULL" : $"N'{team.Replace("'", "''")}'";
                string idParam = string.IsNullOrWhiteSpace(id) ? "NULL" : $"N'{id.Replace("'", "''")}'";

                string query = $"EXEC USP_GetEmployeeDirectory @Search={sParam}, @Team={tParam}, @PageNumber={pageNumber}, @PageSize={pageSize}, @Id={idParam}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<List<EmployeeDirectoryDto>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                DataTable dt = ds.Tables[0];
                int statusCode = 200;
                string message = "Success";
                int totalRecords = 0;

                if (dt.Rows.Count > 0)
                {
                    var firstRow = dt.Rows[0];
                    if (dt.Columns.Contains("ResultStatus"))
                    {
                        statusCode = Convert.ToInt32(firstRow["ResultStatus"]);
                        message = firstRow["ResultMessage"]?.ToString() ?? "";
                    }
                    if (dt.Columns.Contains("TotalRecords"))
                    {
                        totalRecords = Convert.ToInt32(firstRow["TotalRecords"]);
                    }
                }

                List<EmployeeDirectoryDto> list = new List<EmployeeDirectoryDto>();
                if (statusCode == 200)
                {
                    // Data in Table 0
                    if (dt.Columns.Contains("Id") || dt.Columns.Count > 5)
                    {
                        list = DataRowToObject.CreateListFromTable<EmployeeDirectoryDto>(dt);
                    }
                    // Data in Table 1
                    else if (ds.Tables.Count > 1)
                    {
                        list = DataRowToObject.CreateListFromTable<EmployeeDirectoryDto>(ds.Tables[1]);
                    }
                }

                return new ApiResponseModel<List<EmployeeDirectoryDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list,
                    TotalRecords = totalRecords > 0 ? totalRecords : list.Count
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<EmployeeDirectoryDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<EmployeeSearchResponse>>> SearchEmployees(EmployeeSearchRequest request)
        {
            try
            {
                string sParam = string.IsNullOrWhiteSpace(request.SearchTerm) ? "NULL" : $"N'{request.SearchTerm.Replace("'", "''")}'";
                string dParam = string.IsNullOrWhiteSpace(request.Department) ? "NULL" : $"N'{request.Department.Replace("'", "''")}'";
                string desParam = string.IsNullOrWhiteSpace(request.Designation) ? "NULL" : $"N'{request.Designation.Replace("'", "''")}'";

                string query = $"EXEC USP_SearchEmployees @SearchTerm={sParam}, @Department={dParam}, @Designation={desParam}, @JobId={(request.JobId.HasValue ? request.JobId.Value.ToString() : "NULL")}, @PageNumber={request.PageNumber}, @PageSize={request.PageSize}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<List<EmployeeSearchResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                List<EmployeeSearchResponse> list = DataRowToObject.CreateListFromTable<EmployeeSearchResponse>(ds.Tables[0]);
                int totalRecords = ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0 ? Convert.ToInt32(ds.Tables[1].Rows[0][0]) : list.Count;

                return new ApiResponseModel<List<EmployeeSearchResponse>>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = list,
                    TotalRecords = totalRecords
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<EmployeeSearchResponse>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<EmployeeDetailResponse>> GetEmployeeDetail(string id)
        {
            try
            {
                string query = $"EXEC USP_GetEmployeeById @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<EmployeeDetailResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = row.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(row["ResultStatus"]) : 200;
                string message = row.Table.Columns.Contains("ResultMessage") ? row["ResultMessage"]?.ToString() : "Success";

                if (statusCode != 200)
                {
                    return new ApiResponseModel<EmployeeDetailResponse> { Success = false, Message = message, StatusCode = statusCode };
                }

                EmployeeDetailResponse details = new EmployeeDetailResponse();

                // Table 1: Basic Info
                if (ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    details.BasicInfo = DataRowToObject.CreateItemFromRow<EmployeeResponse>(ds.Tables[1].Rows[0]);
                }

                // Table 2: Personal Details
                if (ds.Tables.Count > 2 && ds.Tables[2].Rows.Count > 0)
                {
                    details.PersonalDetails = DataRowToObject.CreateItemFromRow<EmployeePersonalDetails>(ds.Tables[2].Rows[0]);
                }

                // Table 3: Professional Details
                if (ds.Tables.Count > 3 && ds.Tables[3].Rows.Count > 0)
                {
                    details.ProfessionalDetails = DataRowToObject.CreateItemFromRow<EmployeeProfessionalDetails>(ds.Tables[3].Rows[0]);
                }

                // Table 4: Payroll
                if (ds.Tables.Count > 4 && ds.Tables[4].Rows.Count > 0)
                {
                    details.Payroll = DataRowToObject.CreateItemFromRow<EmployeePayroll>(ds.Tables[4].Rows[0]);
                    
                    // Nested Bank Details
                    details.Payroll.BankDetails = DataRowToObject.CreateItemFromRow<EmployeeBankDetails>(ds.Tables[4].Rows[0]);
                }

                // Table 5: Statutory Info
                if (ds.Tables.Count > 5 && ds.Tables[5].Rows.Count > 0 && details.Payroll != null)
                {
                    details.Payroll.StatutoryInfo = DataRowToObject.CreateItemFromRow<EmployeeStatutoryInfo>(ds.Tables[5].Rows[0]);
                }

                // Table 6: Work Experience
                if (ds.Tables.Count > 6 && details.BasicInfo != null)
                {
                    details.BasicInfo.WorkExperience = DataRowToObject.CreateListFromTable<EmployeeWorkExperienceDto>(ds.Tables[6]);
                }

                // Table 7: Education
                if (ds.Tables.Count > 7 && details.BasicInfo != null)
                {
                    details.BasicInfo.Education = DataRowToObject.CreateListFromTable<EmployeeEducationDto>(ds.Tables[7]);
                }

                // Table 8: Documents
                if (ds.Tables.Count > 8 && details.BasicInfo != null)
                {
                    details.BasicInfo.Documents = DataRowToObject.CreateListFromTable<EmployeeDocumentDto>(ds.Tables[8]);
                }

                // Table 9: Skills
                if (ds.Tables.Count > 9 && details.BasicInfo != null)
                {
                    details.BasicInfo.Skills = DataRowToObject.CreateListFromTable<EmployeeSkillDto>(ds.Tables[9]);
                }

                // Merge shared data into BasicInfo if it's missing but present in other tables
                if (details.BasicInfo != null)
                {
                    if (string.IsNullOrEmpty(details.BasicInfo.Gender) && details.PersonalDetails != null)
                        details.BasicInfo.Gender = details.PersonalDetails.Gender;
                    
                    if (string.IsNullOrEmpty(details.BasicInfo.Address) && details.PersonalDetails != null)
                        details.BasicInfo.Address = details.PersonalDetails.Address;

                    if (string.IsNullOrEmpty(details.BasicInfo.EmployeeType) && details.ProfessionalDetails != null)
                        details.BasicInfo.EmployeeType = details.ProfessionalDetails.EmploymentType;
                }

                return new ApiResponseModel<EmployeeDetailResponse>
                {
                    Success = true,
                    Message = message,
                    Data = details,
                    StatusCode = 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<EmployeeDetailResponse> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion

        public async Task<ApiResponseModel<List<EmployeeResponse>>> GetAllActiveEmployees()
        {
            try
            {
                string query = "SELECT EmployeeId, FirstName, LastName, Email, DesignationId, DepartmentId, Phone FROM Tracket_Master_Employees WHERE IsActive = 1 AND IsDeleted = 0";
                var dt = await _gf.GetDataTableFromQueryAsync(query);
                var list = new List<EmployeeResponse>();
                if (dt != null && dt.Rows.Count > 0)
                {
                    foreach (System.Data.DataRow row in dt.Rows)
                    {
                        list.Add(new EmployeeResponse
                        {
                            Guid = row["EmployeeId"].ToString(),
                            FirstName = row["FirstName"].ToString(),
                            LastName = row["LastName"].ToString(),
                            Email = row["Email"].ToString(),
                            Phone = row["Phone"].ToString()
                        });
                    }
                }
                return new ApiResponseModel<List<EmployeeResponse>> { Success = true, Message = "Success", StatusCode = 200, Data = list };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<EmployeeResponse>> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> GetMyInterviews(long employeeId, int pageNumber = 1, int pageSize = 10)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "EmployeeId", employeeId },
                    { "PageNumber", pageNumber },
                    { "PageSize", pageSize }
                };
                var ds = await _gf.GetDataSetFromStoredProcAsync("USP_Employee_GetMyInterviews", parameters);
                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    var interviews = _gf.ConvertDataTableToList(ds.Tables[0]);
                    return new ApiResponseModel<object> { Success = true, Message = "Success", StatusCode = 200, Data = interviews };
                }
                return new ApiResponseModel<object> { Success = true, Message = "Success", StatusCode = 200, Data = new List<object>() };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

    }
}
