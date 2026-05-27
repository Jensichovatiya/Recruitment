using JobRequirement.API.Helper;
using JobRequirement.API.Models;

namespace JobRequirement.API.Interface
{
    public interface ITodoService
    {
        Task<ApiResponseModel<List<TodoResponse>>> GetAllTodos();
        Task<ApiResponseModel<TodoResponse>> GetTodoById(long todoId);
        Task<ApiResponseModel<object>> AddEditTodo(TodoRequest request);
        Task<ApiResponseModel<bool>> DeleteTodo(long todoId);
        Task<ApiResponseModel<TodoLookupsDto>> GetTodoLookups();
    }
}
