using System;

namespace tutor.API.Models
{
    public class Coupon
    {
        public int CouponID { get; set; }
        public string CouponCode { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string DiscountType { get; set; } = string.Empty; // Percentage, Fixed
        public decimal DiscountValue { get; set; }
        public int? CourseID { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? ExpiryDate { get; set; }
        public int? MaxTotalUses { get; set; }
        public int? MaxUsesPerUser { get; set; }
        public decimal? MinOrderValue { get; set; }
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string? UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
    }

    public class CouponRequest
    {
        public int CouponID { get; set; }
        public string CouponCode { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string DiscountType { get; set; } = string.Empty;
        public decimal DiscountValue { get; set; }
        public int? CourseID { get; set; }
        public string? CourseIDs { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? ExpiryDate { get; set; }
        public int? MaxTotalUses { get; set; }
        public int? MaxUsesPerUser { get; set; }
        public decimal? MinOrderValue { get; set; }
        public bool IsActive { get; set; }
        public string? User { get; set; }
    }

    public class CouponActionRequest
    {
        public int CouponID { get; set; }
        public string ActionType { get; set; } = string.Empty;
        public string User { get; set; } = "System";
    }
}
