using candidate.API.Helper;
using System;
using System.Net.Http;
using System.Text.Json;
using System.Threading.Tasks;
using candidate.API.Interface;
using candidate.API.Models;

namespace candidate.API.Services
{
    public class TutorIntegrationService : ITutorIntegrationService
    {
        private readonly HttpClient _httpClient;

        public TutorIntegrationService(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public async Task<ApiResponseModel<CandidateCourseDto>> GetCourseFromTutorApiAsync(string courseId)
        {
            try
            {
                var response = await _httpClient.GetAsync($"http://localhost:5238/api/Course/GetById/{courseId}");

                if (!response.IsSuccessStatusCode)
                {
                    return new ApiResponseModel<CandidateCourseDto>
                    {
                        Success = false,
                        Message = $"Failed to fetch course from tutor API. Status: {response.StatusCode}",
                        StatusCode = (int)response.StatusCode
                    };
                }

                var content = await response.Content.ReadAsStringAsync();
                var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
                var tutorApiResponse = JsonSerializer.Deserialize<TutorApiResponse<TutorCourseDetailDto>>(content, options);

                if (tutorApiResponse == null || !tutorApiResponse.Success || tutorApiResponse.Data == null)
                {
                    return new ApiResponseModel<CandidateCourseDto>
                    {
                        Success = false,
                        Message = tutorApiResponse?.Message ?? "Invalid response from tutor API",
                        StatusCode = tutorApiResponse?.StatusCode ?? 500
                    };
                }

                var tData = tutorApiResponse.Data;

                int lessonsCount = 0;
                int durationHours = 0;
                if (!string.IsNullOrEmpty(tData.CurriculumData) && tData.CurriculumData.Length > 10)
                {
                    lessonsCount = 10;
                    durationHours = 2;
                }

                double rating = 0;
                if (tData.Reviews != null && tData.Reviews.Count > 0)
                {
                    double sum = 0;
                    foreach(var r in tData.Reviews) sum += r.Rating;
                    rating = Math.Round(sum / tData.Reviews.Count, 1);
                }

                var mappedCourse = new CandidateCourseDto
                {
                    Id = tData.CourseID.ToString(),
                    Title = tData.CourseTitle ?? "",
                    Tutor = tData.CreatedBy ?? "Instructor",
                    Category = tData.Category ?? "",
                    Level = tData.Level ?? "Beginner",
                    Rating = rating,
                    Students = 0,
                    Lessons = lessonsCount,
                    Hours = durationHours,
                    Price = tData.Price,
                    IsPaid = tData.IsPaid,
                    ThumbColor = "#3b82f6",
                    Language = tData.Language,
                    Enrolled = false,
                    Progress = 0,
                    CertificateAvailable = true,
                    CurriculumData = tData.CurriculumData,
                    ExamData = tData.ExamData,
                    Description = tData.Description,
                    CoverImage = tData.CoverImage,
                    WhatYoullLearn = tData.WhatYoullLearn?.ToArray() ?? new string[0],
                    Requirements = tData.Requirements?.ToArray() ?? new string[0],
                    TutorBio = tData.TutorBio,
                    PrimaryExpertise = "Professional",
                    YearsExperience = 5,
                    Reviews = tData.Reviews ?? new System.Collections.Generic.List<ReviewDto>(),
                    QA = tData.Qa ?? new System.Collections.Generic.List<QaDto>()
                };

                return new ApiResponseModel<CandidateCourseDto>
                {
                    Success = true,
                    Message = "Success",
                    StatusCode = 200,
                    Data = mappedCourse
                };
            }
            catch (Exception ex)
            {
                return new ApiResponseModel<CandidateCourseDto>
                {
                    Success = false,
                    Message = "Exception while calling tutor API",
                    Errors = new System.Collections.Generic.List<string> { ex.Message },
                    StatusCode = 500
                };
            }
        }
    }
}
