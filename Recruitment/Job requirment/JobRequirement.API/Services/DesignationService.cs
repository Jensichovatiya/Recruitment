using Newtonsoft.Json;
using System.Data;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class DesignationService : IDesignationService
    {
        private readonly GeneralFunctions _gf;

        public DesignationService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        #region designation

        // ─────────────────────────────────────────────────────────────────────
        // ADD / EDIT
        // SP: USP_AddEditDesignation @JsonData
        // Table[0]: ResultStatus, ResultMessage, DesignationId
        // Table[1]: saved designation row
        // ─────────────────────────────────────────────────────────────────────
        public async Task<ApiResponseModel<DesignationResponse>> AddEditDesignation(DesignationRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_AddEditDesignation @JsonData=N'{json.Replace("'", "''")}'";

                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<DesignationResponse> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                long designationId = row.Table.Columns.Contains("DesignationId") && row["DesignationId"] != DBNull.Value
                    ? Convert.ToInt64(row["DesignationId"]) : 0;

                DesignationDetailDto detail = null;
                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                    detail = DataRowToObject.CreateListFromTable<DesignationDetailDto>(ds.Tables[1]).FirstOrDefault();

                return new ApiResponseModel<DesignationResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = new DesignationResponse
                    {
                        ResultStatus = statusCode,
                        ResultMessage = message,
                        DesignationId = designationId,
                        DesignationDetail = detail
                    }
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DesignationResponse> { Success = false, Message = "Error saving designation", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // GET ALL
        // SP: USP_GetAllDesignations
        // Table[0]: ResultStatus, ResultMessage, TotalRecords
        // Table[1]: designation rows (id, designationId, designationName, ...)
        // ─────────────────────────────────────────────────────────────────────
        public async Task<ApiResponseModel<List<DesignationDetailDto>>> GetAllDesignations()
        {
            try
            {
                DataSet ds = await _gf.GetDataSetFromQueryAsync("EXEC USP_GetAllDesignations");

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<List<DesignationDetailDto>> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int totalRecords = row.Table.Columns.Contains("TotalRecords") && row["TotalRecords"] != DBNull.Value
                    ? Convert.ToInt32(row["TotalRecords"]) : 0;

                List<DesignationDetailDto> list = new List<DesignationDetailDto>();

                if (statusCode == 200 && ds.Tables.Count > 1)
                    list = DataRowToObject.CreateListFromTable<DesignationDetailDto>(ds.Tables[1]);

                return new ApiResponseModel<List<DesignationDetailDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list,
                    TotalRecords = totalRecords
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<DesignationDetailDto>> { Success = false, Message = "Error fetching designations", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // GET BY ID
        // SP: USP_GetDesignationById @Id NVARCHAR(100)  (accepts GUID or int)
        // Table[0]: ResultStatus, ResultMessage
        // Table[1]: designation detail row
        // ─────────────────────────────────────────────────────────────────────
        public async Task<ApiResponseModel<DesignationDetailDto>> GetDesignationById(string id)
        {
            try
            {
                string query = $"EXEC USP_GetDesignationById @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<DesignationDetailDto> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                DesignationDetailDto detail = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                    detail = DataRowToObject.CreateListFromTable<DesignationDetailDto>(ds.Tables[1]).FirstOrDefault();

                return new ApiResponseModel<DesignationDetailDto>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = detail
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DesignationDetailDto> { Success = false, Message = "Error fetching designation", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // DELETE
        // SP: USP_DeleteDesignation @Id NVARCHAR(100)  (accepts GUID or int)
        // Table[0]: ResultStatus, ResultMessage
        // ─────────────────────────────────────────────────────────────────────
        public async Task<ApiResponseModel<bool>> DeleteDesignation(string id)
        {
            try
            {
                string query = $"EXEC USP_DeleteDesignation @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<bool> { Success = false, Message = "No response from database", Data = false, StatusCode = 500 };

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
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting designation", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // LOOKUPS
        // SP: usp_GetDesignationLookupsDDL
        // Table[0]: Departments, Table[1]: Levels, Table[2]: ReportsTo
        // ─────────────────────────────────────────────────────────────────────
        public async Task<ApiResponseModel<DesignationLookupsDto>> GetDesignationLookups()
        {
            try
            {
                DataSet ds = await _gf.GetDataSetFromQueryAsync("EXEC usp_GetDesignationLookupsDDL");

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<DesignationLookupsDto> { Success = true, Message = "Success", Data = new DesignationLookupsDto(), StatusCode = 200 };
                }

                var statusRow = ds.Tables[0].Rows[0];
                int statusCode = statusRow.Table.Columns.Contains("ResultStatus") ? Convert.ToInt32(statusRow["ResultStatus"]) : 200;
                string message = statusRow.Table.Columns.Contains("ResultMessage") ? statusRow["ResultMessage"]?.ToString() : "Success";

                var lookups = new DesignationLookupsDto();
                
                if (statusCode == 200)
                {
                    lookups.Departments = ds.Tables.Count > 1 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[1]) : new List<LookupItemDto>();
                    lookups.Levels = ds.Tables.Count > 2 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[2]) : new List<LookupItemDto>();
                    lookups.ReportsTo = ds.Tables.Count > 3 ? DataRowToObject.CreateListFromTable<LookupItemDto>(ds.Tables[3]) : new List<LookupItemDto>();
                }

                return new ApiResponseModel<DesignationLookupsDto> 
                { 
                    Success = statusCode == 200, 
                    Message = message, 
                    Data = lookups, 
                    StatusCode = statusCode 
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DesignationLookupsDto> { Success = false, Message = "Error fetching lookups", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        // ─────────────────────────────────────────────────────────────────────
        // HIERARCHY
        // SP: usp_GetDesignationHierarchy
        // ─────────────────────────────────────────────────────────────────────
        public async Task<ApiResponseModel<List<DesignationHierarchyDto>>> GetDesignationHierarchy()
        {
            try
            {
                DataSet ds = await _gf.GetDataSetFromQueryAsync("EXEC usp_GetDesignationHierarchy");

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<List<DesignationHierarchyDto>> { Success = false, Message = "No data found", StatusCode = 404 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<DesignationHierarchyDto> hierarchy = new List<DesignationHierarchyDto>();

                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    string jsonString = ds.Tables[1].Rows[0][0].ToString();
                    if (!string.IsNullOrEmpty(jsonString))
                        hierarchy = JsonConvert.DeserializeObject<List<DesignationHierarchyDto>>(jsonString);
                }

                return new ApiResponseModel<List<DesignationHierarchyDto>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = hierarchy
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<DesignationHierarchyDto>> { Success = false, Message = "Error fetching hierarchy", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        #endregion
    }
}