using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using JobRequirement.API.Interface;
using JobRequirement.API.Models;
using JobRequirement.API.Helper;

namespace JobRequirement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TodoController : ControllerBase
    {
        private readonly ITodoService _todoService;

        public TodoController(ITodoService todoService)
        {
            _todoService = todoService;
        }

        #region Todo

        [HttpPost("AddEditTodo")]
        public async Task<IActionResult> AddEditTodoAsync([FromBody] TodoRequest request)
        {
            var result = await _todoService.AddEditTodo(request);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetTodoById/{todoId}")]
        public async Task<IActionResult> GetTodoByIdAsync(long todoId)
        {
            var result = await _todoService.GetTodoById(todoId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetAllTodos")]
        public async Task<IActionResult> GetAllTodosAsync()
        {
            var result = await _todoService.GetAllTodos();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpDelete("DeleteTodo/{todoId}")]
        public async Task<IActionResult> DeleteTodoAsync(long todoId)
        {
            var result = await _todoService.DeleteTodo(todoId);
            return result.Success ? Ok(result) : BadRequest(result);
        }

        [HttpGet("GetTodoLookups")]
        public async Task<IActionResult> GetTodoLookupsAsync()
        {
            var result = await _todoService.GetTodoLookups();
            return result.Success ? Ok(result) : BadRequest(result);
        }

        #endregion
    }
}
