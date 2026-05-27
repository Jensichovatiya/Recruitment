using System;
using System.Collections.Generic;
using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class DepartmentRequest
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        [JsonProperty("departmentId")]
        public long DepartmentId { get; set; }
        [JsonProperty("departmentName")]
        public string DepartmentName { get; set; }
        [JsonProperty("departmentCode")]
        public string DepartmentCode { get; set; }
        [JsonProperty("headManagerId")]
        public long? HeadManagerId { get; set; }
        [JsonProperty("locationId")]
        public long? LocationId { get; set; }
        [JsonProperty("parentDepartmentId")]
        public long? ParentDepartmentId { get; set; }
        [JsonProperty("color")]
        public string Color { get; set; }
        [JsonProperty("employeeCount")]
        public int? EmployeeCount { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
        [JsonProperty("isActive")]
        public bool? IsActive { get; set; }
        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class DepartmentResponse
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        public long DepartmentId { get; set; }
        public string DepartmentName { get; set; }
        public string DepartmentCode { get; set; }
        public long? HeadManagerId { get; set; }
        public long? LocationId { get; set; }
        public long? ParentDepartmentId { get; set; }
        public string Color { get; set; }
        public int? EmployeeCount { get; set; }
        public string Description { get; set; }
        public bool? IsActive { get; set; }
        public bool? IsDeleted { get; set; }
        public string CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public string SourceFrom { get; set; }
        
        [JsonProperty("headName")]
        public string HeadName { get; set; }
        
        [JsonProperty("headInitials")]
        public string HeadInitials { get; set; }
        
        [JsonProperty("locationName")]
        public string LocationName { get; set; }

        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; }
    }

    public class DepartmentLookupsDto
    {
        [JsonProperty("managers")]
        public List<LookupItemDto> Managers { get; set; }
        [JsonProperty("locations")]
        public List<LookupItemDto> Locations { get; set; }
        [JsonProperty("parentDepartments")]
        public List<LookupItemDto> ParentDepartments { get; set; }
    }

    public class SubDepartmentDto
    {
        [JsonProperty("name")]
        public string Name { get; set; }
        [JsonProperty("manager")]
        public string Manager { get; set; }
        [JsonProperty("location")]
        public string Location { get; set; }
        [JsonProperty("employeeCount")]
        public int EmployeeCount { get; set; }
    }

    public class DepartmentDirectoryDto
    {
        [JsonProperty("id")]
        public string Id { get; set; }
        [JsonProperty("departmentName")]
        public string DepartmentName { get; set; }
        [JsonProperty("manager")]
        public string Manager { get; set; }
        [JsonProperty("managerInitials")]
        public string ManagerInitials { get; set; }
        [JsonProperty("location")]
        public string Location { get; set; }
        [JsonProperty("employeeCount")]
        public int EmployeeCount { get; set; }
        [JsonProperty("color")]
        public string Color { get; set; }
        [JsonProperty("subDepartments")]
        public List<SubDepartmentDto> SubDepartments { get; set; }
    }
}
