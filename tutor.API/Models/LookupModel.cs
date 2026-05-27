namespace tutor.API.Models
{
    public class LookupModel
    {
        public string LookupValue { get; set; } = "";
        public string LookupText { get; set; } = "";
    }

    public class LookupDto
    {
        public string LookupType { get; set; } = "";
        public string LookupValue { get; set; } = "";
        public string LookupText { get; set; } = "";
    }
}
