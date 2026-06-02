namespace candidate.API.Models
{
    public class PublicTutorProfileDto
    {
        public int TutorID { get; set; }
        public string Handle { get; set; } = "";
        public string Name { get; set; } = "";
        public string Title { get; set; } = "";
        public string Bio { get; set; } = "";
        public string City { get; set; } = "";
        public int ExperienceYears { get; set; }
        public string Image { get; set; } = "";
        public string LinkedIn { get; set; } = "";
        public string Website { get; set; } = "";
        public string GitHub { get; set; } = "";
        public string Twitter { get; set; } = "";
        public string NotableEmployers { get; set; } = "";
        public string VideoUrl { get; set; } = "";
        public string Expertise { get; set; } = "";
        public string[] Languages { get; set; } = new string[0];
        public string[] Badges { get; set; } = new string[0];

        public System.Collections.Generic.List<PublicTutorCourseDto> Courses { get; set; } = new System.Collections.Generic.List<PublicTutorCourseDto>();
        public System.Collections.Generic.List<PublicReviewDto> ReviewsList { get; set; } = new System.Collections.Generic.List<PublicReviewDto>();
    }

    public class PublicTutorCourseDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = "";
        public string Image { get; set; } = "";
        public decimal Rating { get; set; }
        public int Students { get; set; }
        public decimal Price { get; set; }
    }

    public class PublicReviewDto
    {
        public string Reviewer { get; set; } = "";
        public string Course { get; set; } = "";
        public int Rating { get; set; }
        public string Comment { get; set; } = "";
        public string Date { get; set; } = "";
    }
}
