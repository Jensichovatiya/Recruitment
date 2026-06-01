namespace candidate.API.Models
{
    public class SubmitReviewDto
    {
        public int CourseId { get; set; }
        public string Name { get; set; } = "";
        public int Rating { get; set; }
        public string Comment { get; set; } = "";
    }
}
