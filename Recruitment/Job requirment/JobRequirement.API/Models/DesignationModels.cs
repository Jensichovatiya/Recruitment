using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class DesignationRequest
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        [JsonProperty("designationId")]
        public long DesignationId { get; set; }
        [JsonProperty("designationName")]
        public string DesignationName { get; set; }
        [JsonProperty("designationCode")]
        public string DesignationCode { get; set; }
        [JsonProperty("departmentId")]
        public long? DepartmentId { get; set; }
        [JsonProperty("reportsToId")]
        public long? ReportsToId { get; set; }
        [JsonProperty("level")]
        public object Level { get; set; }
        [JsonProperty("levelId")]
        public long? LevelId { get; set; }
        [JsonProperty("color")]
        public string Color { get; set; }
        [JsonProperty("headcount")]
        public int? Headcount { get; set; }
        [JsonProperty("salaryRange")]
        public string SalaryRange { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
        [JsonProperty("isActive")]
        public bool? IsActive { get; set; }
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class DesignationResponse
    {
        [JsonProperty("resultStatus")]
        public int ResultStatus { get; set; }
        [JsonProperty("resultMessage")]
        public string ResultMessage { get; set; }
        [JsonProperty("designationId")]
        public long DesignationId { get; set; }
        [JsonProperty("totalRecords")]
        public int TotalRecords { get; set; }
        [JsonProperty("designationDetail")]
        public DesignationDetailDto DesignationDetail { get; set; }
    }

    public class DesignationDetailDto
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        [JsonProperty("designationId")]
        public long DesignationId { get; set; }
        [JsonProperty("designationName")]
        public string DesignationName { get; set; }
        [JsonProperty("designationCode")]
        public string DesignationCode { get; set; }
        [JsonProperty("departmentId")]
        public long? DepartmentId { get; set; }
        [JsonProperty("departmentName")]
        public string DepartmentName { get; set; }
        [JsonProperty("reportsToId")]
        public long? ReportsToId { get; set; }
        [JsonProperty("reportsToName")]
        public string ReportsToName { get; set; }
        [JsonProperty("level")]
        public string Level { get; set; }
        [JsonProperty("levelId")]
        public long? LevelId { get; set; }
        [JsonProperty("color")]
        public string Color { get; set; }
        [JsonProperty("headcount")]
        public int? Headcount { get; set; }
        [JsonProperty("salaryRange")]
        public string SalaryRange { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
        [JsonProperty("isActive")]
        public bool? IsActive { get; set; }
        [JsonProperty("isDeleted")]
        public bool? IsDeleted { get; set; }
        [JsonProperty("createdBy")]
        public string CreatedBy { get; set; }
        [JsonProperty("createdDate")]
        public DateTime? CreatedDate { get; set; }
        [JsonProperty("updatedBy")]
        public string UpdatedBy { get; set; }
        [JsonProperty("updatedDate")]
        public DateTime? UpdatedDate { get; set; }
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class LookupItemDto
    {
        [JsonProperty("id")]
        public string Id { get; set; }
        [JsonProperty("name")]
        public string Name { get; set; }
    }

    public class DesignationLookupsDto
    {
        public List<LookupItemDto> Departments { get; set; } = new List<LookupItemDto>();
        public List<LookupItemDto> Levels { get; set; } = new List<LookupItemDto>();
        public List<LookupItemDto> ReportsTo { get; set; } = new List<LookupItemDto>();
    }

    public class DesignationHierarchyDto
    {
        [JsonProperty("id")]
        public string Id { get; set; }
        [JsonProperty("name")]
        public string Name { get; set; }
        [JsonProperty("category")]
        public string Category { get; set; }
        [JsonProperty("peopleCount")]
        public int PeopleCount { get; set; }
        [JsonProperty("color")]
        public string ColorCode { get; set; }
        [JsonProperty("subordinates")]
        public List<DesignationHierarchyDto> Subordinates { get; set; } = new List<DesignationHierarchyDto>();
    }
}
