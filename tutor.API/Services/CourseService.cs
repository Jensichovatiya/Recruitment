using Newtonsoft.Json;
using System.Data;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class CourseService : ICourseService
    {
        private readonly GeneralFunctions _gf;

        public CourseService(GeneralFunctions gf)
        {
            _gf = gf;
        }

        public async Task<ApiResponseModel<CourseResponse>> AddEditCourse(CourseRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string query = $"EXEC USP_Course_Upsert @JsonData=N'{json.Replace("'", "''")}'";

                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<CourseResponse> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int courseId = row.Table.Columns.Contains("CourseID") && row["CourseID"] != DBNull.Value
                    ? Convert.ToInt32(row["CourseID"]) : 0;

                Course? detail = null;
                if ((statusCode == 200 || statusCode == 201) && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                    detail = DataRowToObject.CreateListFromTable<Course>(ds.Tables[1]).FirstOrDefault();

                return new ApiResponseModel<CourseResponse>
                {
                    Success = statusCode == 200 || statusCode == 201,
                    Message = message,
                    StatusCode = statusCode,
                    Data = new CourseResponse
                    {
                        ResultStatus = statusCode,
                        ResultMessage = message,
                        CourseID = courseId,
                        CourseDetail = detail
                    }
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CourseResponse> { Success = false, Message = "Error saving course", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<List<Course>>> GetAllCourses()
        {
            try
            {
                DataSet ds = await _gf.GetDataSetFromQueryAsync("EXEC USP_Course_GetAll");

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<List<Course>> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                List<Course> list = new List<Course>();

                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    list = DataRowToObject.CreateListFromTable<Course>(ds.Tables[1]);
                    foreach (var c in list)
                    {
                        if (!string.IsNullOrEmpty(c.CurriculumData))
                        {
                            try {
                                c.Sections = System.Text.Json.JsonSerializer.Deserialize<List<CourseSection>>(c.CurriculumData) ?? new List<CourseSection>();
                            } catch { }
                        }
                    }
                }

                return new ApiResponseModel<List<Course>>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<Course>> { Success = false, Message = "Error fetching courses", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
 
        public async Task<ApiResponseModel<List<Course>>> GetActiveCourses()
        {
            try
            {
                string query = "EXEC USP_Course_GetActive";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                var list = new List<Course>();
                if (ds != null && ds.Tables.Count > 0)
                {
                    list = DataRowToObject.CreateListFromTable<Course>(ds.Tables[0]);
                    foreach (var c in list)
                    {
                        if (!string.IsNullOrEmpty(c.CurriculumData))
                        {
                            try {
                                c.Sections = System.Text.Json.JsonSerializer.Deserialize<List<CourseSection>>(c.CurriculumData) ?? new List<CourseSection>();
                            } catch { }
                        }
                    }
                }

                return new ApiResponseModel<List<Course>>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = list
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<List<Course>> { Success = false, Message = "Error fetching active courses", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<Course>> GetCourseById(string id)
        {
            try
            {
                string query = $"EXEC USP_Course_GetById @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<Course> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                Course? detail = null;
                if (statusCode == 200 && ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    detail = DataRowToObject.CreateListFromTable<Course>(ds.Tables[1]).FirstOrDefault();
                    if (detail != null)
                    {
                        if (ds.Tables.Count > 2)
                            detail.WhatYoullLearn = ds.Tables[2].AsEnumerable().Select(r => r["Skill"]?.ToString() ?? "").ToArray();
                        if (ds.Tables.Count > 3)
                            detail.Requirements = ds.Tables[3].AsEnumerable().Select(r => r["Requirement"]?.ToString() ?? "").ToArray();
                        if (ds.Tables.Count > 4)
                            detail.Reviews = DataRowToObject.CreateListFromTable<ReviewDto>(ds.Tables[4]);
                        if (ds.Tables.Count > 5)
                            detail.QA = DataRowToObject.CreateListFromTable<QaDto>(ds.Tables[5]);
                        
                        if (!string.IsNullOrEmpty(detail.CurriculumData))
                        {
                            try {
                                detail.Sections = System.Text.Json.JsonSerializer.Deserialize<List<CourseSection>>(detail.CurriculumData) ?? new List<CourseSection>();
                            } catch { }
                        }
                    }
                }

                return new ApiResponseModel<Course>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = detail
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<Course> { Success = false, Message = "Error fetching course", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }

        public async Task<ApiResponseModel<bool>> DeleteCourse(string id)
        {
            try
            {
                string query = $"EXEC USP_Course_Delete @Id=N'{id.Replace("'", "''")}'";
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
                return new ApiResponseModel<bool> { Success = false, Message = "Error deleting course", Errors = new List<string> { ex.Message }, Data = false, StatusCode = 500 };
            }
        }
        public async Task<ApiResponseModel<DropdownDataResponse>> GetDropdownData()
        {
            try
            {
                DataSet ds = await _gf.GetDataSetFromQueryAsync("EXEC USP_Lookup_GetAll");

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<DropdownDataResponse> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";

                var response = new DropdownDataResponse();

                if (statusCode == 200 && ds.Tables.Count > 1)
                {
                    var table = ds.Tables[1];
                    foreach (DataRow r in table.Rows)
                    {
                        string type = r["LookupType"]?.ToString() ?? "";
                        string value = r["LookupValue"]?.ToString() ?? "";
                        string text = r["LookupText"]?.ToString() ?? "";

                        var item = new DropdownItem { Value = value, Text = text };

                        if (type == "Category") response.Categories.Add(item);
                        else if (type == "Level") response.Levels.Add(item);
                        else if (type == "Language") response.Languages.Add(item);
                    }
                }

                return new ApiResponseModel<DropdownDataResponse>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = response
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<DropdownDataResponse> { Success = false, Message = "Error fetching dropdown data", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
        public async Task<ApiResponseModel<int>> DuplicateCourse(int id)
        {
            try
            {
                string query = $"EXEC USP_Course_Duplicate @Id={id}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(query);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return new ApiResponseModel<int> { Success = false, Message = "No response from database", StatusCode = 500 };

                var row = ds.Tables[0].Rows[0];
                int statusCode = Convert.ToInt32(row["ResultStatus"]);
                string message = row["ResultMessage"]?.ToString() ?? "";
                int newCourseId = row["CourseID"] != DBNull.Value ? Convert.ToInt32(row["CourseID"]) : 0;

                return new ApiResponseModel<int>
                {
                    Success = statusCode == 200,
                    Message = message,
                    StatusCode = statusCode,
                    Data = newCourseId
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<int> { Success = false, Message = "Error duplicating course", Errors = new List<string> { ex.Message }, StatusCode = 500 };
            }
        }
    }
}
