using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;
using JobRequirement.API.Helper;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;

namespace JobRequirement.API.Services
{
    public class FormBuilderService : IFormBuilderService
    {
        private readonly GeneralFunctions _gf;

        public FormBuilderService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<bool>> SaveForm(long jobId, string schema)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "JobId", jobId },
                    { "FormSchema", schema }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_SaveJobForm", parameters);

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
                return new ApiResponseModel<bool> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<string>> GetForm(long jobId)
        {
            try
            {
                var parameters = new Dictionary<string, object> { { "JobId", jobId } };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_GetJobForm", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<string> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                string schema = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    schema = ds.Tables[1].Rows[0]["FormSchema"]?.ToString();
                }

                return new ApiResponseModel<string>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = schema
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<string> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
        public async Task<ApiResponseModel<long>> SaveTemplate(long id, string name, string schema, long jobId = 0)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "Id", id },
                    { "Name", name },
                    { "SchemaJSON", schema },
                    { "JobId", jobId }
                };
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_SaveFormTemplate", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<long> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var row = ds.Tables[0].Rows[0];
                long newId = Convert.ToInt64(row["NewId"]);

                return new ApiResponseModel<long>
                {
                    Success = true,
                    Message = "Template saved successfully",
                    StatusCode = 200,
                    Data = newId
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<long> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<object>> GetTemplates()
        {
            try
            {
                string query = "EXEC USP_GetFormTemplates";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                {
                    return new ApiResponseModel<object> { Success = false, Message = "No response from database", StatusCode = 500 };
                }

                var list = new List<Dictionary<string, object>>();
                foreach (DataRow row in ds.Tables[0].Rows)
                {
                    var dict = new Dictionary<string, object>();
                    foreach (DataColumn col in ds.Tables[0].Columns)
                    {
                        dict[col.ColumnName] = row[col];
                    }
                    list.Add(dict);
                }

                return new ApiResponseModel<object>
                {
                    Success = true,
                    Message = "Templates fetched successfully",
                    StatusCode = 200,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<object> { Success = false, Message = "Error", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
    }
}
