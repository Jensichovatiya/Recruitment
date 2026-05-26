namespace JobRequirement.API.Models
{
    public class SaveScoreCardRequest
    {
        public int JobId { get; set; }
        public string ScoreCardSchema { get; set; }
    }

    public class ScoreCardResponse
    {
        public int Id { get; set; }
        public int JobId { get; set; }
        public string ScoreCardSchema { get; set; }
    }
}
