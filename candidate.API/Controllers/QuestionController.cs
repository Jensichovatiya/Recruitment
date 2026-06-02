using Microsoft.AspNetCore.Mvc;
using candidate.API.Interface;
using candidate.API.Models;
using candidate.API.Helper;

namespace candidate.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class QuestionController : ControllerBase
    {
        private readonly IQuestionService _questionService;

        public QuestionController(IQuestionService questionService)
        {
            _questionService = questionService;
        }

        [HttpGet("Course/{courseId}")]
        public async Task<IActionResult> GetQuestionsByCourse(int courseId, [FromQuery] string? lessonId)
        {
            var response = await _questionService.GetQuestionsByCourseAsync(courseId, lessonId);
            if (response.Success)
                return Ok(response);
            return BadRequest(response);
        }

        [HttpPost]
        public async Task<IActionResult> AskQuestion([FromBody] CreateCourseQuestionDto request)
        {
            var response = await _questionService.AskQuestionAsync(request);
            if (response.Success)
                return Ok(response);
            return BadRequest(response);
        }

        [HttpPost("Reply")]
        public async Task<IActionResult> AddReply([FromBody] CreateCourseQuestionReplyDto request)
        {
            var response = await _questionService.AddReplyAsync(request);
            if (response.Success)
                return Ok(response);
            return BadRequest(response);
        }

        [HttpPut("{id}/Resolve")]
        public async Task<IActionResult> ResolveQuestion(int id, [FromQuery] int candidateId)
        {
            var response = await _questionService.MarkAsResolvedAsync(id, candidateId);
            if (response.Success)
                return Ok(response);
            return BadRequest(response);
        }
    }
}
