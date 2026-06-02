using Newtonsoft.Json;
using System;
using System.Collections.Generic;

namespace JobRequirement.API.Models
{
    public class CareerSiteJobListingDto
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        [JsonProperty("jobId")]
        public long JobId { get; set; }
        [JsonProperty("jobTitle")]
        public string JobTitle { get; set; }
        [JsonProperty("postedDate")]
        public DateTime PostedDate { get; set; }
        [JsonProperty("salaryRange")]
        public string SalaryRange { get; set; }
        [JsonProperty("department")]
        public string Department { get; set; }
        [JsonProperty("location")]
        public string Location { get; set; }
        [JsonProperty("employmentType")]
        public string EmploymentType { get; set; }
    }

    public class CareerSiteJobDetailDto
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        [JsonProperty("jobId")]
        public long JobId { get; set; }
        [JsonProperty("jobTitle")]
        public string JobTitle { get; set; }
        [JsonProperty("jobDescription")]
        public string JobDescription { get; set; }
        [JsonProperty("responsibilities")]
        public string Responsibilities { get; set; }
        [JsonProperty("requirements")]
        public string Requirements { get; set; }
        [JsonProperty("benefits")]
        public string Benefits { get; set; }
        [JsonProperty("skills")]
        public List<string> Skills { get; set; }
        [JsonProperty("experience")]
        public string Experience { get; set; }
        [JsonProperty("openings")]
        public int Openings { get; set; }
        [JsonProperty("closingDate")]
        public DateTime? ClosingDate { get; set; }
        [JsonProperty("department")]
        public string Department { get; set; }
        [JsonProperty("location")]
        public string Location { get; set; }
        [JsonProperty("employmentType")]
        public string EmploymentType { get; set; }
    }

    public class FormAnswerDto
    {
        [JsonProperty("key")]
        public string Key { get; set; }
        [JsonProperty("name")]
        public string Name { get; set; }
        [JsonProperty("label")]
        public string Label { get; set; }
        [JsonProperty("type")]
        public string Type { get; set; }
        [JsonProperty("value")]
        public string Value { get; set; }
    }

    public class CareerSiteApplicationRequest
    {
        [JsonProperty("jobId")]
        public long JobId { get; set; }
        [JsonProperty("formId")]
        public long? FormId { get; set; }
        [JsonProperty("firstName")]
        public string FirstName { get; set; }
        [JsonProperty("lastName")]
        public string LastName { get; set; }
        [JsonProperty("email")]
        public string Email { get; set; }
        [JsonProperty("phone")]
        public string Phone { get; set; }
        [JsonProperty("currentLocation")]
        public string CurrentLocation { get; set; }
        [JsonProperty("linkedIn")]
        public string LinkedIn { get; set; }
        [JsonProperty("portfolio")]
        public string Portfolio { get; set; }
        [JsonProperty("noticePeriod")]
        public string NoticePeriod { get; set; }
        [JsonProperty("expectedSalary")]
        public decimal ExpectedSalary { get; set; }
        [JsonProperty("resumeUrl")]
        public string ResumeUrl { get; set; }
        [JsonProperty("answers")]
        public List<FormAnswerDto> Answers { get; set; }
    }
}
