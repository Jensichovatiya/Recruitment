using System.Collections.Generic;

namespace tutor.API.Models
{
    public class AnalyticsResponse
    {
        public AnalyticsSummary Summary { get; set; }
        public List<AnalyticsDataItem> Countries { get; set; }
        public List<AnalyticsDataItem> Devices { get; set; }
        public List<FunnelItem> Funnel { get; set; }
    }

    public class AnalyticsSummary
    {
        public int CourseViews { get; set; }
        public int Enrollments { get; set; }
        public int CompletionRate { get; set; }
        public int AvgWatchTime { get; set; }
    }

    public class AnalyticsDataItem
    {
        public string C { get; set; } // Category (Country or Device)
        public int V { get; set; } // Value (Percentage)
    }

    public class FunnelItem
    {
        public string Step { get; set; }
        public int Count { get; set; }
        public double Pct { get; set; }
    }

    public class TutorDashboardResponse
    {
        public TutorStats Stats { get; set; } = new TutorStats();
        public List<TopCourseItem> TopCourses { get; set; } = new List<TopCourseItem>();
        public List<RecentReviewItem> RecentReviews { get; set; } = new List<RecentReviewItem>();
        public List<StudentQuestionItem> Questions { get; set; } = new List<StudentQuestionItem>();
    }

    public class TutorStats
    {
        public string TotalRevenue { get; set; } = "₹0";
        public int ActiveStudents { get; set; }
        public int TotalCourses { get; set; }
        public decimal AvgRating { get; set; }
    }

    public class TopCourseItem
    {
        public string Id { get; set; } = "";
        public string Title { get; set; } = "";
        public int Students { get; set; }
        public string Revenue { get; set; } = "₹0";
        public decimal Rating { get; set; }
        public int Completion { get; set; }
    }

    public class RecentReviewItem
    {
        public string Name { get; set; } = "";
        public int Rating { get; set; }
        public string Text { get; set; } = "";
        public string Course { get; set; } = "";
        public string When { get; set; } = "";
    }

    public class StudentQuestionItem
    {
        public string Student { get; set; } = "";
        public string Course { get; set; } = "";
        public string Q { get; set; } = "";
        public string When { get; set; } = "";
    }
}
