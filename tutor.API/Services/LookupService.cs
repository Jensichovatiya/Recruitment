using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class LookupService : ILookupService
    {
        private readonly GeneralFunctions _gf;

        public LookupService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<List<LookupDto>>> GetAllLookups()
        {
            try
            {
                DataSet ds = await _gf.GetDataSetFromQueryAsync("EXEC USP_Lookup_GetAll");

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                {
                    return new ApiResponseModel<List<LookupDto>> 
                    { 
                        Success = false, 
                        Message = "No response from database", 
                        StatusCode = 500 
                    };
                }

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
                return new ApiResponseModel<List<LookupDto>>
                {
                    Success = false,
                    Message = "Error fetching lookups",
                    Errors = new List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }
    }
}
