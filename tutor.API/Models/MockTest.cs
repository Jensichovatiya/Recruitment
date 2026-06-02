using System;

namespace tutor.API.Models
{
    public class MockTest
    {
        public int TestID { get; set; }
        public string Title { get; set; } = "";
        public string? Category { get; set; }
        public string? Difficulty { get; set; }
        public int? QuestionsCount { get; set; }
        public int? DurationMinutes { get; set; }
        public string? QuestionsData { get; set; }
        public int? PassMark { get; set; }
        public int? PointsPerQuestion { get; set; }
        public int? CreatedByTutorID { get; set; }
        public bool? IsActive { get; set; }
        public bool? IsDeleted { get; set; }
        public DateTime? CreatedDate { get; set; }
        public int AttemptsCount { get; set; }
        public int BestScore { get; set; }
        public int OverallTestsAttempted { get; set; }
        public decimal OverallAverageScore { get; set; }
        public int OverallTotalAttempts { get; set; }
        public string? AttemptDates { get; set; }
    }

    public class MockTestRequest : MockTest
    {
    }

    public class MockTestResponse
    {
        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; } = "";
        public int TestID { get; set; }
        public MockTest? TestDetail { get; set; }
    }
}
