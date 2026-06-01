using System.Data;
using Newtonsoft.Json;
using tutor.API.Helper;
using tutor.API.Interface;
using tutor.API.Models;

namespace tutor.API.Services
{
    public class CourseBuildService : ICourseBuildService
    {
        private readonly GeneralFunctions _gf;
        private readonly IConfiguration _config;
        private readonly IWebHostEnvironment _env;

        public CourseBuildService(GeneralFunctions gf, IConfiguration config, IWebHostEnvironment env)
        {
            _gf = gf;
            _config = config;
            _env = env;
        }

        // ─── Helper ──────────────────────────────────────────────────────────────

        private static T? FirstOrNull<T>(DataTable dt) where T : class, new()
            => DataRowToObject.CreateListFromTable<T>(dt).FirstOrDefault();

        private static (int status, string message) ReadStatusRow(DataTable dt)
        {
            if (dt.Rows.Count == 0) return (500, "No response from database");
            var row = dt.Rows[0];
            return (Convert.ToInt32(row["ResultStatus"]), row["ResultMessage"]?.ToString() ?? "");
        }

        // ─── Sections ────────────────────────────────────────────────────────────

        public async Task<ApiResponseModel<CourseSectionModel>> UpsertSection(CourseSectionRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string q    = $"EXEC USP_CourseSection_Upsert @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds  = await _gf.GetDataSetFromQueryAsync(q);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return Fail<CourseSectionModel>("No response from database");

                var (status, msg) = ReadStatusRow(ds.Tables[0]);
                bool ok = status is 200 or 201;
                if (ok)
                {
                    int sectionId = Convert.ToInt32(ds.Tables[0].Rows[0]["SectionID"]);
                    request.SectionID = sectionId;
                }
                return new ApiResponseModel<CourseSectionModel>
                {
                    Success = ok, Message = msg, StatusCode = status,
                    Data = ok ? request : null
                };
            }
            catch (Exception ex) { return Fail<CourseSectionModel>(ex.Message); }
        }

        public async Task<ApiResponseModel<List<SectionDetailDto>>> GetSections(int courseId)
        {
            try
            {
                string q   = $"EXEC USP_CourseSection_GetAll @CourseID={courseId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(q);

                if (ds == null || ds.Tables.Count == 0)
                    return Fail<List<SectionDetailDto>>("No response");

                var (status, msg) = ReadStatusRow(ds.Tables[0]);
                if (status != 200) return new ApiResponseModel<List<SectionDetailDto>> { Success = false, Message = msg, StatusCode = status, Data = new() };

                var sections = new Dictionary<int, SectionDetailDto>();
                if (ds.Tables.Count > 1)
                {
                    foreach (DataRow row in ds.Tables[1].Rows)
                    {
                        int sid = Convert.ToInt32(row["SectionID"]);
                        if (!sections.ContainsKey(sid))
                        {
                            sections[sid] = new SectionDetailDto
                            {
                                SectionID    = sid,
                                CourseID     = Convert.ToInt32(row["CourseID"]),
                                SectionTitle = row["Title"]?.ToString() ?? "",
                                SectionSort  = row["SortOrder"] != DBNull.Value ? Convert.ToInt32(row["SortOrder"]) : 0,
                                Lessons      = new()
                            };
                        }

                        if (row["LessonID"] != DBNull.Value)
                        {
                            sections[sid].Lessons.Add(MapLesson(row));
                        }
                    }
                }

                return Ok(sections.Values.ToList());
            }
            catch (Exception ex) { return Fail<List<SectionDetailDto>>(ex.Message); }
        }

        public async Task<ApiResponseModel<bool>> DeleteSection(int sectionId)
        {
            try
            {
                string q   = $"EXEC USP_CourseSection_Delete @SectionID={sectionId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(q);
                var (status, msg) = ReadStatusRow(ds.Tables[0]);
                return new ApiResponseModel<bool> { Success = status == 200, Message = msg, StatusCode = status, Data = status == 200 };
            }
            catch (Exception ex) { return Fail<bool>(ex.Message); }
        }

        // ─── Lessons ─────────────────────────────────────────────────────────────

        public async Task<ApiResponseModel<CourseLessonModel>> UpsertLesson(CourseLessonRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string q    = $"EXEC USP_CourseLesson_Upsert @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds  = await _gf.GetDataSetFromQueryAsync(q);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return Fail<CourseLessonModel>("No response from database");

                var (status, msg) = ReadStatusRow(ds.Tables[0]);
                bool ok = status is 200 or 201;
                if (ok)
                    request.LessonID = Convert.ToInt32(ds.Tables[0].Rows[0]["LessonID"]);

                return new ApiResponseModel<CourseLessonModel>
                {
                    Success = ok, Message = msg, StatusCode = status,
                    Data = ok ? request : null
                };
            }
            catch (Exception ex) { return Fail<CourseLessonModel>(ex.Message); }
        }

        public async Task<ApiResponseModel<bool>> DeleteLesson(int lessonId)
        {
            try
            {
                string q   = $"EXEC USP_CourseLesson_Delete @LessonID={lessonId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(q);
                var (status, msg) = ReadStatusRow(ds.Tables[0]);
                return new ApiResponseModel<bool> { Success = status == 200, Message = msg, StatusCode = status, Data = status == 200 };
            }
            catch (Exception ex) { return Fail<bool>(ex.Message); }
        }

        // ─── Quiz Questions ───────────────────────────────────────────────────────

        public async Task<ApiResponseModel<QuizQuestionModel>> UpsertQuizQuestion(QuizQuestionRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string q    = $"EXEC USP_QuizQuestion_Upsert @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds  = await _gf.GetDataSetFromQueryAsync(q);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return Fail<QuizQuestionModel>("No response from database");

                var (status, msg) = ReadStatusRow(ds.Tables[0]);
                bool ok = status is 200 or 201;
                if (ok)
                    request.QuestionID = Convert.ToInt32(ds.Tables[0].Rows[0]["QuestionID"]);

                return new ApiResponseModel<QuizQuestionModel>
                {
                    Success = ok, Message = msg, StatusCode = status,
                    Data = ok ? request : null
                };
            }
            catch (Exception ex) { return Fail<QuizQuestionModel>(ex.Message); }
        }

        // ─── Final Exam ───────────────────────────────────────────────────────────

        public async Task<ApiResponseModel<FinalExamModel>> UpsertFinalExam(FinalExamRequest request)
        {
            try
            {
                string json = JsonConvert.SerializeObject(request);
                string q    = $"EXEC USP_FinalExam_Upsert @JsonData=N'{json.Replace("'", "''")}'";
                DataSet ds  = await _gf.GetDataSetFromQueryAsync(q);

                if (ds == null || ds.Tables.Count == 0 || ds.Tables[0].Rows.Count == 0)
                    return Fail<FinalExamModel>("No response from database");

                var (status, msg) = ReadStatusRow(ds.Tables[0]);
                bool ok = status is 200 or 201;
                if (ok && ds.Tables[0].Rows[0]["ExamID"] != DBNull.Value)
                    request.ExamID = Convert.ToInt32(ds.Tables[0].Rows[0]["ExamID"]);

                return new ApiResponseModel<FinalExamModel>
                {
                    Success = ok, Message = msg, StatusCode = status,
                    Data = ok ? request : null
                };
            }
            catch (Exception ex) { return Fail<FinalExamModel>(ex.Message); }
        }

        public async Task<ApiResponseModel<FinalExamModel>> GetFinalExam(int courseId)
        {
            try
            {
                string q   = $"EXEC USP_FinalExam_GetByCourse @CourseID={courseId}";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(q);

                if (ds == null || ds.Tables.Count == 0)
                    return Fail<FinalExamModel>("No response");

                var (status, msg) = ReadStatusRow(ds.Tables[0]);
                if (status != 200) return new ApiResponseModel<FinalExamModel> { Success = false, Message = msg, StatusCode = status };

                FinalExamModel? exam = null;
                if (ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                {
                    exam = FirstOrNull<FinalExamModel>(ds.Tables[1]);
                }
                if (exam == null) return Ok<FinalExamModel>(null);

                // Questions
                if (ds.Tables.Count > 2)
                {
                    var qList = DataRowToObject.CreateListFromTable<ExamQuestionModel>(ds.Tables[2]);
                    // Options
                    var oList = ds.Tables.Count > 3
                        ? DataRowToObject.CreateListFromTable<ExamOptionModel>(ds.Tables[3])
                        : new List<ExamOptionModel>();

                    foreach (var eq in qList)
                        eq.Options = oList.Where(o => o.ExamQuestionID == eq.ExamQuestionID).ToList();

                    exam.Questions = qList;
                }

                return Ok(exam);
            }
            catch (Exception ex) { return Fail<FinalExamModel>(ex.Message); }
        }

        // ─── Cover Image ─────────────────────────────────────────────────────────

        public async Task<ApiResponseModel<CoverImageResponse>> UploadCoverImage(int courseId, IFormFile file, string updatedBy)
        {
            try
            {
                // Save file to wwwroot/uploads/courses/covers/
                string uploadsDir = Path.Combine(_env.ContentRootPath, "uploads", "courses", "covers");
                Directory.CreateDirectory(uploadsDir);

                string ext      = Path.GetExtension(file.FileName).ToLowerInvariant();
                string fileName = $"course_{courseId}_{Guid.NewGuid():N}{ext}";
                string filePath = Path.Combine(uploadsDir, fileName);

                using var stream = new FileStream(filePath, FileMode.Create);
                await file.CopyToAsync(stream);

                // Relative path stored in DB
                string relativePath = $"/uploads/courses/covers/{fileName}";

                string q   = $"EXEC USP_Course_UploadCoverImage @CourseID={courseId}, @ImagePath=N'{relativePath.Replace("'", "''")}', @UpdatedBy=N'{updatedBy.Replace("'","''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(q);

                if (ds == null || ds.Tables.Count == 0)
                    return Fail<CoverImageResponse>("DB error after file save");

                var (status, msg) = ReadStatusRow(ds.Tables[0]);
                bool ok = status == 200;

                // Build public URL  (if base url configured, use it; else relative)
                string baseUrl = _config["AppSettings:BaseUrl"] ?? "";
                string publicUrl = string.IsNullOrEmpty(baseUrl) ? relativePath : $"{baseUrl.TrimEnd('/')}{relativePath}";

                return new ApiResponseModel<CoverImageResponse>
                {
                    Success = ok, Message = ok ? "Cover image uploaded" : msg, StatusCode = status,
                    Data = ok ? new CoverImageResponse { CoverImagePath = relativePath, CoverImageUrl = publicUrl } : null
                };
            }
            catch (Exception ex) { return Fail<CoverImageResponse>(ex.Message); }
        }

        // ─── Publish ─────────────────────────────────────────────────────────────

        public async Task<ApiResponseModel<bool>> PublishCourse(int courseId, PublishCourseRequest request)
        {
            try
            {
                string action     = request.Action.Replace("'", "''");
                string updatedBy  = (request.UpdatedBy ?? "Admin").Replace("'", "''");
                string q  = $"EXEC USP_Course_Publish @CourseID={courseId}, @Action=N'{action}', @UpdatedBy=N'{updatedBy}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(q);

                if (ds == null || ds.Tables.Count == 0)
                    return Fail<bool>("No response from database");

                var (status, msg) = ReadStatusRow(ds.Tables[0]);
                return new ApiResponseModel<bool> { Success = status == 200, Message = msg, StatusCode = status, Data = status == 200 };
            }
            catch (Exception ex) { return Fail<bool>(ex.Message); }
        }

        // ─── Full Course ──────────────────────────────────────────────────────────

        public async Task<ApiResponseModel<FullCourseResponse>> GetFullCourse(string id)
        {
            try
            {
                string q   = $"EXEC USP_Course_GetFullById @Id=N'{id.Replace("'", "''")}'";
                DataSet ds = await _gf.GetDataSetFromQueryAsync(q);

                if (ds == null || ds.Tables.Count == 0)
                    return Fail<FullCourseResponse>("No response");

                var (status, msg) = ReadStatusRow(ds.Tables[0]);
                if (status != 200) return new ApiResponseModel<FullCourseResponse> { Success = false, Message = msg, StatusCode = status };

                var result = new FullCourseResponse();

                // Table 1: Course
                if (ds.Tables.Count > 1 && ds.Tables[1].Rows.Count > 0)
                    result.Course = DataRowToObject.CreateListFromTable<Course>(ds.Tables[1]).FirstOrDefault();

                // Table 2: Sections + Lessons (flat join)
                if (ds.Tables.Count > 2)
                {
                    var secMap = new Dictionary<int, SectionDetailDto>();
                    foreach (DataRow row in ds.Tables[2].Rows)
                    {
                        int sid = Convert.ToInt32(row["SectionID"]);
                        if (!secMap.ContainsKey(sid))
                        {
                            secMap[sid] = new SectionDetailDto
                            {
                                SectionID    = sid,
                                CourseID     = Convert.ToInt32(row["CourseID"]),
                                SectionTitle = row["SectionTitle"]?.ToString() ?? "",
                                SectionSort  = row["SectionSort"] != DBNull.Value ? Convert.ToInt32(row["SectionSort"]) : 0,
                                Lessons      = new()
                            };
                        }

                        if (row["LessonID"] != DBNull.Value)
                            secMap[sid].Lessons.Add(MapLesson(row));
                    }
                    result.Sections = secMap.Values.OrderBy(s => s.SectionSort).ToList();
                }

                // Table 3: Exam
                FinalExamModel? exam = null;
                if (ds.Tables.Count > 3 && ds.Tables[3].Rows.Count > 0)
                    exam = DataRowToObject.CreateListFromTable<FinalExamModel>(ds.Tables[3]).FirstOrDefault();

                if (exam != null)
                {
                    // Table 4: Exam Questions
                    if (ds.Tables.Count > 4)
                    {
                        var qList = DataRowToObject.CreateListFromTable<ExamQuestionModel>(ds.Tables[4]);
                        // Table 5: Exam Options
                        var oList = ds.Tables.Count > 5
                            ? DataRowToObject.CreateListFromTable<ExamOptionModel>(ds.Tables[5])
                            : new List<ExamOptionModel>();

                        foreach (var eq in qList)
                            eq.Options = oList.Where(o => o.ExamQuestionID == eq.ExamQuestionID).ToList();

                        exam.Questions = qList;
                    }
                    result.FinalExam = exam;
                }

                return Ok(result);
            }
            catch (Exception ex) { return Fail<FullCourseResponse>(ex.Message); }
        }

        // ─── Private helpers ──────────────────────────────────────────────────────

        private static LessonDetailDto MapLesson(DataRow row)
        {
            return new LessonDetailDto
            {
                LessonID      = Convert.ToInt32(row["LessonID"]),
                LessonTitle   = row["LessonTitle"]?.ToString() ?? "",
                LessonType    = row["LessonType"]?.ToString() ?? "",
                LessonSort    = row["LessonSort"] != DBNull.Value ? Convert.ToInt32(row["LessonSort"]) : 0,
                IsPreview     = row["IsPreview"] != DBNull.Value && Convert.ToBoolean(row["IsPreview"]),
                VideoSource   = row.Table.Columns.Contains("VideoSource") ? row["VideoSource"]?.ToString() : null,
                VideoUrl      = row.Table.Columns.Contains("VideoUrl") ? row["VideoUrl"]?.ToString() : null,
                VideoFilePath = row.Table.Columns.Contains("VideoFilePath") ? row["VideoFilePath"]?.ToString() : null,
                DurationSeconds = row.Table.Columns.Contains("DurationSeconds") && row["DurationSeconds"] != DBNull.Value ? Convert.ToInt32(row["DurationSeconds"]) : null,
                ReadingContent  = row.Table.Columns.Contains("ReadingContent") ? row["ReadingContent"]?.ToString() : null,
                EstimatedMinutes = row.Table.Columns.Contains("EstimatedMinutes") && row["EstimatedMinutes"] != DBNull.Value ? Convert.ToInt32(row["EstimatedMinutes"]) : null,
                QuizLessonID  = row.Table.Columns.Contains("QuizLessonID") && row["QuizLessonID"] != DBNull.Value ? Convert.ToInt32(row["QuizLessonID"]) : null,
                QuizPassMark  = row.Table.Columns.Contains("QuizPassMark") && row["QuizPassMark"] != DBNull.Value ? Convert.ToInt32(row["QuizPassMark"]) : null,
                QuizTimeLimit = row.Table.Columns.Contains("QuizTimeLimit") && row["QuizTimeLimit"] != DBNull.Value ? Convert.ToInt32(row["QuizTimeLimit"]) : null,
            };
        }

        private static ApiResponseModel<T> Ok<T>(T data) =>
            new() { Success = true, Message = "Success", StatusCode = 200, Data = data };

        private static ApiResponseModel<T> Fail<T>(string message, List<string>? errors = null) =>
            new() { Success = false, Message = message, StatusCode = 500, Errors = errors };
    }
}
