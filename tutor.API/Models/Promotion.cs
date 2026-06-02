using System;

namespace tutor.API.Models
{
    public class Promotion
    {
        public int PromotionID { get; set; }
        public Guid? PromotionGUID { get; set; }
        public string PromotionName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string PromotionType { get; set; } = string.Empty; // Flash sale, Bundle deal, Seasonal, New student
        public string DiscountType { get; set; } = string.Empty; // Percentage, Fixed
        public decimal DiscountValue { get; set; }
        public string? CourseIDs { get; set; } // Comma separated IDs
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string? BannerColor { get; set; }
        public int Views { get; set; }
        public int Conversions { get; set; }
        public int TotalCourses { get; set; }
        public decimal ConversionRate { get; set; }
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
        public string? Status { get; set; } // calculated in SP: live, scheduled, ended
        public string? CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string? UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
    }

    public class PromotionRequest
    {
        public int PromotionID { get; set; }
        public string PromotionName { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string PromotionType { get; set; } = string.Empty;
        public string DiscountType { get; set; } = string.Empty;
        public decimal DiscountValue { get; set; }
        public string? CourseIDs { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string? BannerColor { get; set; }
        public int Views { get; set; }
        public int Conversions { get; set; }
        public bool IsActive { get; set; }
        public string? User { get; set; }
    }
}
