using System.Collections.Generic;

namespace tutor.API.Models
{
    public class OnboardingContent
    {
        public OnboardingConfig Config { get; set; } = new OnboardingConfig();
        public List<OnboardingFeature> Features { get; set; } = new List<OnboardingFeature>();
    }

    public class OnboardingConfig
    {
        public int ConfigID { get; set; }
        public string HeroTitle { get; set; } = string.Empty;
        public string HeroSubtitle { get; set; } = string.Empty;
        public decimal AvgCoursePrice { get; set; }
        public decimal TutorRevenueShare { get; set; }
        public string ReachMillions { get; set; } = string.Empty;
        public string GlobalAudience { get; set; } = string.Empty;
        public int ActiveTutors { get; set; }
    }

    public class OnboardingFeature
    {
        public int FeatureID { get; set; }
        public string Icon { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int SortOrder { get; set; }
    }
}
