using System.Collections.Generic;

namespace tutor.API.Models
{
    public class EarningsResponse
    {
        public EarningsSummary Summary { get; set; }
        public List<RevenueByCourseItem> RevenueByCourse { get; set; }
        public List<TransactionItem> Transactions { get; set; }
        public List<RecentPayoutItem> RecentPayouts { get; set; }
    }

    public class EarningsSummary
    {
        public decimal LifetimeEarnings { get; set; }
        public decimal ThisMonth { get; set; }
        public decimal AvailableBalance { get; set; }
        public decimal Pending { get; set; }
    }

    public class RevenueByCourseItem
    {
        public string Title { get; set; }
        public decimal Amount { get; set; }
        public int Pct { get; set; }
    }

    public class TransactionItem
    {
        public string Id { get; set; }
        public string When { get; set; }
        public string Course { get; set; }
        public string Student { get; set; }
        public decimal Amount { get; set; }
        public decimal Fee { get; set; }
        public decimal Net { get; set; }
    }

    public class RecentPayoutItem
    {
        public string Id { get; set; }
        public string Date { get; set; }
        public decimal Amount { get; set; }
        public string Method { get; set; }
        public string Status { get; set; }
    }
}
