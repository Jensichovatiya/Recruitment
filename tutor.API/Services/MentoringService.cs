using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;
using Newtonsoft.Json;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class MentoringService : IMentoringService
    {
        private readonly GeneralFunctions _gf;

        public MentoringService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<MentoringResponse>> AddEditMentoringSession(MentoringRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_Mentoring_Upsert @JsonData=N'{json.Replace("'", "''")}'";

                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<MentoringResponse> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int sessionId = row.Table.Columns.Contains("SessionID") && row["SessionID"] != DBNull.Value
                    ? Convert.ToInt32(row["SessionID"]) : 0;

                return new ApiResponseModel<MentoringResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = new MentoringResponse { ResultStatus = statusCode, ResultMessage = message, SessionID = sessionId }
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<MentoringResponse> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<MentoringSession>>> GetAllMentoringSessions()
        {
            try
            {
                string query = "EXEC USP_Mentoring_GetAll";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0)
                    return new ApiResponseModel<List<MentoringSession>> { Success = false, Message = "No data found", StatusCode = 404 };

                List<MentoringSession> list = DataRowToObject.CreateListFromTable<MentoringSession>(ds.Tables[0]);

                return new ApiResponseModel<List<MentoringSession>>
                {
                    Success = true,
                    Message = "Data fetched successfully",
                    StatusCode = 200,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<MentoringSession>> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<MentoringSession>> GetMentoringSessionById(string id)
        {
            try
            {
                string query = $"EXEC USP_Mentoring_GetById @SessionID={id}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<MentoringSession> { Success = false, Message = "Not found", StatusCode = 404 };

                MentoringSession item = DataRowToObject.CreateListFromTable<MentoringSession>(ds.Tables[0]).FirstOrDefault();

                return new ApiResponseModel<MentoringSession>
                {
                    Success = true,
                    Message = "Data fetched successfully",
                    StatusCode = 200,
                    Data = item
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<MentoringSession> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteMentoringSession(string id)
        {
            try
            {
                string query = $"EXEC USP_Mentoring_Delete @SessionID={id}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                int rows = 0;
                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    rows = Convert.ToInt32(ds.Tables[0].Rows[0]["RowsAffected"]);
                }

                return new ApiResponseModel<bool>
                {
                    Success = rows > 0,
                    Message = rows > 0 ? "Deleted successfully" : "Failed to delete",
                    StatusCode = rows > 0 ? 200 : 400,
                    Data = rows > 0
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<bool> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<LookupModel>>> GetSessionTypes()
        {
            try
            {
                string query = "EXEC USP_Lookup_GetAll";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                var list = new List<LookupModel>();
                
                if (ds != null && ds.Tables.Count > 1)
                {
                    foreach (DataRow row in ds.Tables[1].Rows)
                    {
                        if (row["LookupType"]?.ToString() == "MentoringType")
                        {
                            var val = row["LookupValue"]?.ToString();
                            var txt = row["LookupText"]?.ToString();
                            
                            if (!list.Any(x => x.LookupValue == val))
                            {
                                list.Add(new LookupModel
                                {
                                    LookupValue = val,
                                    LookupText = txt
                                });
                            }
                        }
                    }
                }

                return new ApiResponseModel<List<LookupModel>>
                {
                    Success = true,
                    Message = "Data fetched successfully",
                    StatusCode = 200,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<LookupModel>> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }
    }
}
