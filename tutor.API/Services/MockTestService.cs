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
    public class MockTestService : IMockTestService
    {
        private readonly GeneralFunctions _gf;

        public MockTestService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<MockTestResponse>> AddEditMockTest(MockTestRequest request)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "JsonData", JsonConvert.SerializeObject(request) }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_MockTest_Upsert", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<MockTestResponse> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int testId = row.Table.Columns.Contains("TestID") && row["TestID"] != DBNull.Value
                    ? Convert.ToInt32(row["TestID"]) : 0;

                return new ApiResponseModel<MockTestResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = new MockTestResponse { ResultStatus = statusCode, ResultMessage = message, TestID = testId }
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<MockTestResponse> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<MockTest>>> GetAllMockTests(int candidateId)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateID", candidateId }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_MockTest_GetAll", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<List<MockTest>> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<MockTest> list = new List<MockTest>();
                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<MockTest>(ds.Tables[1]);
                }

                return new ApiResponseModel<List<MockTest>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<MockTest>> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<MockTest>> GetMockTestById(string id)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "TestID", id }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_MockTest_GetById", parameters);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<MockTest> { Success = false, Message = "Not found", StatusCode = 404 };

                MockTest item = DataRowToObject.CreateListFromTable<MockTest>(ds.Tables[0]).FirstOrDefault();

                return new ApiResponseModel<MockTest>
                {
                    Success = true,
                    Message = "Data fetched successfully",
                    StatusCode = 200,
                    Data = item
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<MockTest> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteMockTest(string id)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "TestID", id }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_MockTest_Delete", parameters);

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

        public async Task<ApiResponseModel<List<LookupModel>>> GetQuestionTypes()
        {
            try
            {
                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_Lookup_GetAll", null);

                var list = new List<LookupModel>();

                if (ds != null && ds.Tables.Count > 1)
                {
                    foreach (DataRow row in ds.Tables[1].Rows)
                    {
                        if (row["LookupType"]?.ToString() == "QuestionType")
                        {
                            list.Add(new LookupModel
                            {
                                LookupValue = row["LookupValue"]?.ToString(),
                                LookupText = row["LookupText"]?.ToString()
                            });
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

        public async Task<ApiResponseModel<int>> SaveMockTestAttempt(MockTestAttemptRequest request)
        {
            try
            {
                var parameters = new Dictionary<string, object>
                {
                    { "CandidateID", request.CandidateID },
                    { "TestID", request.TestID },
                    { "Score", request.Score },
                    { "TotalQuestions", request.TotalQuestions },
                    { "AnswersData", request.AnswersData }
                };

                DataSet ds = await _gf.GetDataSetFromParamsAsync("USP_MockTest_SaveAttempt", parameters);

                int attemptId = 0;
                if (ds != null && ds.Tables.Count > 0 && ds.Tables[0].Rows.Count > 0)
                {
                    attemptId = Convert.ToInt32(ds.Tables[0].Rows[0]["AttemptID"]);
                }

                return new ApiResponseModel<int>
                {
                    Success = attemptId > 0,
                    Message = attemptId > 0 ? "Attempt saved successfully" : "Failed to save attempt",
                    StatusCode = attemptId > 0 ? 200 : 400,
                    Data = attemptId
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<int> { Success = false, Message = ex.Message, StatusCode = 500 };
            }
        }
    }
}
