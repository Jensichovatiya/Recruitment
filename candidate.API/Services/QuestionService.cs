using System.Data;
using Microsoft.Data.SqlClient;
using candidate.API.Helper;
using candidate.API.Interface;
using candidate.API.Models;

namespace candidate.API.Services
{
    public class QuestionService : IQuestionService
    {
        public async Task<ApiResponseModel<List<CourseQuestionDto>>> GetQuestionsByCourseAsync(int courseId, string? lessonId)
        {
            var response = new ApiResponseModel<List<CourseQuestionDto>> { Success = true, Data = new List<CourseQuestionDto>() };
            try
            {
                using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand("Tracket_Master_SP_GetQuestionsByCourse", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@CourseId", courseId);
                cmd.Parameters.AddWithValue("@LessonId", (object?)lessonId ?? DBNull.Value);

                using var reader = await cmd.ExecuteReaderAsync();
                var dt = new DataTable();
                dt.Load(reader);

                var questions = DataRowToObject.CreateListFromTable<CourseQuestionDto>(dt);
                
                if (questions.Count > 0)
                {
                    var questionIds = string.Join(",", questions.Select(q => q.Id));
                    
                    using var repliesCmd = new SqlCommand("Tracket_Master_SP_GetQuestionReplies", conn);
                    repliesCmd.CommandType = CommandType.StoredProcedure;
                    repliesCmd.Parameters.AddWithValue("@QuestionIds", questionIds);
                    
                    using var repliesReader = await repliesCmd.ExecuteReaderAsync();
                    var repliesDt = new DataTable();
                    repliesDt.Load(repliesReader);
                    var allReplies = DataRowToObject.CreateListFromTable<CourseQuestionReplyDto>(repliesDt);

                    foreach (var q in questions)
                    {
                        q.Replies = allReplies.Where(r => r.QuestionId == q.Id).ToList();
                    }
                }

                response.Data = questions;
            }
            catch (Exception ex)
            {
                response.Success = false;
                response.Message = ex.Message;
            }
            return response;
        }

        public async Task<ApiResponseModel<CourseQuestionDto>> GetQuestionDetailsAsync(int questionId)
        {
            var response = new ApiResponseModel<CourseQuestionDto> { Success = true };
            try
            {
                await Task.CompletedTask;
                // Unimplemented for now
            }
            catch (Exception ex)
            {
                response.Success = false;
                response.Message = ex.Message;
            }
            return response;
        }

        public async Task<ApiResponseModel<CourseQuestionDto>> AskQuestionAsync(CreateCourseQuestionDto request)
        {
            var response = new ApiResponseModel<CourseQuestionDto> { Success = true };
            try
            {
                using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand("Tracket_Master_SP_AskQuestion", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@CourseId", request.CourseId);
                cmd.Parameters.AddWithValue("@SectionId", (object?)request.SectionId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@LessonId", (object?)request.LessonId ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@CandidateId", request.CandidateId);
                cmd.Parameters.AddWithValue("@Title", request.Title);
                cmd.Parameters.AddWithValue("@Body", request.Body);
                
                var insertedIdParam = new SqlParameter("@InsertedId", SqlDbType.Int) { Direction = ParameterDirection.Output };
                cmd.Parameters.Add(insertedIdParam);

                await cmd.ExecuteNonQueryAsync();
                int id = (int)insertedIdParam.Value;
                
                response.Data = new CourseQuestionDto
                {
                    Id = id,
                    CourseId = request.CourseId,
                    Title = request.Title,
                    Body = request.Body,
                    CreatedAt = DateTime.UtcNow,
                    CandidateId = request.CandidateId
                };
            }
            catch (Exception ex)
            {
                response.Success = false;
                response.Message = ex.Message;
            }
            return response;
        }

        public async Task<ApiResponseModel<CourseQuestionReplyDto>> AddReplyAsync(CreateCourseQuestionReplyDto request)
        {
            var response = new ApiResponseModel<CourseQuestionReplyDto> { Success = true };
            try
            {
                using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
                await conn.OpenAsync();

                using var cmd = new SqlCommand("Tracket_Master_SP_AddQuestionReply", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@QuestionId", request.QuestionId);
                cmd.Parameters.AddWithValue("@UserId", request.UserId);
                cmd.Parameters.AddWithValue("@UserRole", request.UserRole);
                cmd.Parameters.AddWithValue("@Body", request.Body);
                
                var insertedIdParam = new SqlParameter("@InsertedId", SqlDbType.Int) { Direction = ParameterDirection.Output };
                cmd.Parameters.Add(insertedIdParam);

                await cmd.ExecuteNonQueryAsync();
                int id = (int)insertedIdParam.Value;
                
                response.Data = new CourseQuestionReplyDto
                {
                    Id = id,
                    QuestionId = request.QuestionId,
                    UserId = request.UserId,
                    UserRole = request.UserRole,
                    Body = request.Body,
                    CreatedAt = DateTime.UtcNow
                };
            }
            catch (Exception ex)
            {
                response.Success = false;
                response.Message = ex.Message;
            }
            return response;
        }

        public async Task<ApiResponseModel<bool>> MarkAsResolvedAsync(int questionId, int candidateId)
        {
            var response = new ApiResponseModel<bool> { Success = true };
            try
            {
                using var conn = new SqlConnection(DbConnectionFactory.ConnectionString);
                await conn.OpenAsync();
                
                using var cmd = new SqlCommand("Tracket_Master_SP_MarkQuestionAsResolved", conn);
                cmd.CommandType = CommandType.StoredProcedure;
                cmd.Parameters.AddWithValue("@QuestionId", questionId);
                cmd.Parameters.AddWithValue("@CandidateId", candidateId);
                
                var rowsAffectedParam = new SqlParameter("@RowsAffected", SqlDbType.Int) { Direction = ParameterDirection.Output };
                cmd.Parameters.Add(rowsAffectedParam);

                await cmd.ExecuteNonQueryAsync();
                int rows = (int)rowsAffectedParam.Value;
                
                response.Data = rows > 0;
            }
            catch (Exception ex)
            {
                response.Success = false;
                response.Message = ex.Message;
            }
            return response;
        }

        public async Task<ApiResponseModel<bool>> AcceptAnswerAsync(int replyId, int candidateId)
        {
            var response = new ApiResponseModel<bool> { Success = true };
            await Task.CompletedTask;
            return response;
        }

        public async Task<ApiResponseModel<bool>> PinQuestionAsync(int questionId, int tutorId)
        {
            var response = new ApiResponseModel<bool> { Success = true };
            await Task.CompletedTask;
            return response;
        }
    }
}
