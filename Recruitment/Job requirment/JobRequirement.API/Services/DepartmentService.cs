using System.Data;
using Newtonsoft.Json;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class DepartmentService : IDepartmentService
    {   
        private readonly GeneralFunctions _gf;

        public DepartmentService(GeneralFunctions gf)
        {
            _gf = gf;
        }
        #region Department
        public async Task<ApiResponseModel<List<DepartmentResponse>>> GetAllDepartments()
        {
            try
            {
                string query = $"EXEC USP_Department_GetAll";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<DepartmentResponse>> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                int totalRecords = row.Table.Columns.Contains("TotalRecords") && row["TotalRecords"] != DBNull.Value ? Convert.ToInt32(row["TotalRecords"]) : 0;

                List<DepartmentResponse> list = new List<DepartmentResponse>();

                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<DepartmentResponse>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<DepartmentResponse>>
                {
                    Success = statusCode == 200,
                    Message = row["ResultMessage"]?.ToString() ?? "",
                    StatusCode = statusCode,
                    Data = list,
                    TotalRecords = totalRecords
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<DepartmentResponse>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<DepartmentResponse>> GetDepartmentById(string id)
        {
            try
            {
                string query = $"EXEC USP_Department_GetById @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<DepartmentResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);

                DepartmentResponse details = null;

                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    var list = DataRowToObject.CreateListFromTable<DepartmentResponse>(ds.Tables[1]);
                    details = list.FirstOrDefault();
                }

                return new ApiResponseModel<DepartmentResponse>
                {
                    Success = statusCode == 200,
                    Message = row["ResultMessage"]?.ToString() ?? "",
                    StatusCode = statusCode,
                    Data = details
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DepartmentResponse> { Success = false, Message = "Error fetching department", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<DepartmentResponse>> AddEditDepartment(DepartmentRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditDepartment @JsonData=N'{json.Replace("'", "''")}'";

                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<DepartmentResponse> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                long departmentId = row.Table.Columns.Contains("DepartmentId") ? Convert.ToInt64(row["DepartmentId"]) : 0;

                var data = new DepartmentResponse
                {
                    
                };
                
             
                
                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1)
                {
                    var details = DataRowToObject.CreateListFromTable<DepartmentResponse>(ds.Tables[1]);
                    data = details.FirstOrDefault();
                }

                return new ApiResponseModel<DepartmentResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = row["ResultMessage"]?.ToString() ?? "",
                    StatusCode = statusCode,
                    Data = data
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DepartmentResponse> { Success = false, Message = "Error saving department", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteDepartment(string id)
        {
            try
            {
                string query = $"EXEC USP_Department_Delete @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", Data = false, StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);

                return new ApiResponseModel<bool>
                {
                    Success = statusCode == 200,
                    Message = row["ResultMessage"]?.ToString() ?? "",
                    StatusCode = statusCode,
                    Data = statusCode == 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = "Error", Data = false, Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<DepartmentLookupsDto>> GetDepartmentLookups(long? excludeDepartmentId = null)
        {
            try
            {
                string query = $"EXEC usp_GetDepartmentLookupsDDL @ExcludeDepartmentId={(excludeDepartmentId.HasValue ? excludeDepartmentId.Value.ToString() : "NULL")}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<DepartmentLookupsDto>
                    {
                        Success = true,
                        Message = "Success",
                        Data = new DepartmentLookupsDto
                        {
                            ParentDepartments = new List<LookupItemDto>(),
                            Managers = new List<LookupItemDto>(),
                            Locations = new List<LookupItemDto>()
                        },
                        StatusCode = 200
                    };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var response = new DepartmentLookupsDto
                {
                    Managers = ds.Tables.Count > 1 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]) : new List<LookupItemDto>(),
                    Locations = ds.Tables.Count > 2 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]) : new List<LookupItemDto>(),
                    ParentDepartments = ds.Tables.Count > 3 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]) : new List<LookupItemDto>()
                };

                return new ApiResponseModel<DepartmentLookupsDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = response
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DepartmentLookupsDto> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<DepartmentDirectoryDto>>> GetDepartmentsDirectory(string searchTerm = null)
        {
            try
            {
                string query = $"EXEC USP_GetDepartmentsDirectory @SearchTerm=N'{(searchTerm ?? "").Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<List<DepartmentDirectoryDto>> { Success = true, Message = "Success", Data = new List<DepartmentDirectoryDto>(), StatusCode = 200 };
                }

                var list = DataRowToObject.CreateListFromTable<DepartmentDirectoryDto>(ds.Tables[0]);

                return new ApiResponseModel<List<DepartmentDirectoryDto>>
                {
                    Success = true,
                    Message = "Success",
                    Data = list,
                    StatusCode = 200
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<DepartmentDirectoryDto>> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion
    }
}
