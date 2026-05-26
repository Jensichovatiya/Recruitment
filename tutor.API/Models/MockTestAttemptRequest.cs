namespace tutor.API.Models
{
    public class MockTestAttemptRequest
    {
        public int CandidateID { get; set; }
        public int TestID { get; set; }
        public int Score { get; set; }
        public int TotalQuestions { get; set; }
        public string AnswersData { get; set; }
    }
}
