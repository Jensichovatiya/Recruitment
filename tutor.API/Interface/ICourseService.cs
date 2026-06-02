using System.Collections.Generic;
using System.Threading.Tasks;
using tutor.API.Helper;
using tutor.API.Models;

namespace tutor.API.Interface
{
    public interface ICourseService
    {
        Task<ApiResponseModel<CourseResponse>> AddEditCourse(CourseRequest request);
        Task<ApiResponseModel<Course>> GetCourseById(string id);
        Task<ApiResponseModel<List<Course>>> GetAllCourses();
        Task<ApiResponseModel<List<Course>>> GetActiveCourses();
        Task<ApiResponseModel<bool>> DeleteCourse(string id);
        Task<ApiResponseModel<DropdownDataResponse>> GetDropdownData();
        Task<ApiResponseModel<int>> DuplicateCourse(int id);
    }
}
