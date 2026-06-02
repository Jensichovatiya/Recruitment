using Newtonsoft.Json;
using System.Text.Json.Serialization;

namespace JobRequirement.API.Models
{
    public class LocationRequest
    {
        [JsonProperty("id")]
        [JsonPropertyName("id")]
        public string Guid { get; set; }
        [JsonProperty("locationId")]
        [JsonPropertyName("locationId")]
        public long LocationId { get; set; }
        [JsonProperty("locationCode")]
        [JsonPropertyName("locationCode")]
        public string LocationCode { get; set; }
        [JsonProperty("locationName")]
        [JsonPropertyName("locationName")]
        public string LocationName { get; set; }
        [JsonProperty("type")]
        [JsonPropertyName("type")]
        public string Type { get; set; }
        [JsonProperty("streetAddress")]
        [JsonPropertyName("streetAddress")]
        public string StreetAddress { get; set; }
        [JsonProperty("zipCode")]
        [JsonPropertyName("zipCode")]
        public string ZipCode { get; set; }
        [JsonProperty("city")]
        [JsonPropertyName("city")]
        public string City { get; set; }
        [JsonProperty("state")]
        [JsonPropertyName("state")]
        public string State { get; set; }
        [JsonProperty("country")]
        [JsonPropertyName("country")]
        public string Country { get; set; }
        [JsonProperty("phone")]
        [JsonPropertyName("phone")]
        public string Phone { get; set; }
        [JsonProperty("email")]
        [JsonPropertyName("email")]
        public string Email { get; set; }
        [JsonProperty("timeZone")]
        [JsonPropertyName("timeZone")]
        public string TimeZone { get; set; }
        [JsonProperty("employeeCount")]
        [JsonPropertyName("employeeCount")]
        public int? EmployeeCount { get; set; }
        [JsonProperty("isActive")]
        [JsonPropertyName("isActive")]
        public bool? IsActive { get; set; }
        [JsonProperty("userActionBy")]
        [JsonPropertyName("userActionBy")]
        public string UserActionBy { get; set; }
        [JsonProperty("sourceFrom")]
        [JsonPropertyName("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class LocationResponse
    {
        [JsonProperty("id")]
        [JsonPropertyName("id")]
        public string Id { get; set; }

        [JsonProperty("locationId")]
        [JsonPropertyName("locationId")]
        public long LocationId { get; set; }

        [JsonProperty("locationCode")]
        [JsonPropertyName("locationCode")]
        public string LocationCode { get; set; }

        [JsonProperty("locationName")]
        [JsonPropertyName("locationName")]
        public string LocationName { get; set; }

        [JsonProperty("type")]
        [JsonPropertyName("type")]
        public string Type { get; set; }

        [JsonProperty("streetAddress")]
        [JsonPropertyName("streetAddress")]
        public string StreetAddress { get; set; }

        [JsonProperty("zipCode")]
        [JsonPropertyName("zipCode")]
        public string ZipCode { get; set; }

        [JsonProperty("city")]
        [JsonPropertyName("city")]
        public string City { get; set; }

        [JsonProperty("state")]
        [JsonPropertyName("state")]
        public string State { get; set; }

        [JsonProperty("country")]
        [JsonPropertyName("country")]
        public string Country { get; set; }

        [JsonProperty("phone")]
        [JsonPropertyName("phone")]
        public string Phone { get; set; }

        [JsonProperty("email")]
        [JsonPropertyName("email")]
        public string Email { get; set; }

        [JsonProperty("timeZone")]
        [JsonPropertyName("timeZone")]
        public string TimeZone { get; set; }

        [JsonProperty("employeeCount")]
        [JsonPropertyName("employeeCount")]
        public int? EmployeeCount { get; set; }

        [JsonProperty("isActive")]
        [JsonPropertyName("isActive")]
        public bool? IsActive { get; set; }

        [JsonProperty("isDeleted")]
        [JsonPropertyName("isDeleted")]
        public bool? IsDeleted { get; set; }

        [JsonProperty("createdBy")]
        [JsonPropertyName("createdBy")]
        public string CreatedBy { get; set; }

        [JsonProperty("createdDate")]
        [JsonPropertyName("createdDate")]
        public DateTime? CreatedDate { get; set; }

        [JsonProperty("updatedBy")]
        [JsonPropertyName("updatedBy")]
        public string UpdatedBy { get; set; }

        [JsonProperty("updatedDate")]
        [JsonPropertyName("updatedDate")]
        public DateTime? UpdatedDate { get; set; }

        [JsonProperty("sourceFrom")]
        [JsonPropertyName("sourceFrom")]
        public string SourceFrom { get; set; }

        [JsonProperty("resultStatus")]
        [JsonPropertyName("resultStatus")]
        public int ResultStatus { get; set; }

        [JsonProperty("resultMessage")]
        [JsonPropertyName("resultMessage")]
        public string ResultMessage { get; set; }
    }

    public class LocationLookupsDto
    {
        [JsonProperty("locationTypes")]
        public List<LookupItemDto> LocationTypes { get; set; }
        [JsonProperty("timezones")]
        [JsonPropertyName("timezones")]
        public List<LookupItemDto> Timezones { get; set; }
    }

    public class LocationSummaryDto
    {
        [JsonProperty("totalLocations")]
        [JsonPropertyName("totalLocations")]
        public int TotalLocations { get; set; }
        [JsonProperty("activeLocations")]
        [JsonPropertyName("activeLocations")]
        public int ActiveLocations { get; set; }
        [JsonProperty("branches")]
        [JsonPropertyName("branches")]
        public int Branches { get; set; }
        [JsonProperty("totalEmployees")]
        [JsonPropertyName("totalEmployees")]
        public int TotalEmployees { get; set; }
    }

    public class LocationDirectoryDto
    {
        [JsonProperty("id")]
        public long Id { get; set; }
        [JsonProperty("locationName")]
        public string LocationName { get; set; }
        [JsonProperty("tag")]
        public string Tag { get; set; }
        [JsonProperty("address")]
        public string Address { get; set; }
        [JsonProperty("phone")]
        public string Phone { get; set; }
        [JsonProperty("email")]
        public string Email { get; set; }
        [JsonProperty("timezone")]
        public string Timezone { get; set; }
        [JsonProperty("employeeCount")]
        public int EmployeeCount { get; set; }
        [JsonProperty("status")]
        public string Status { get; set; }
        [JsonProperty("iconColor")]
        public string IconColor { get; set; }
    }

    public class LocationsDirectoryResponseDto
    {
        [JsonProperty("summary")]
        public LocationSummaryDto Summary { get; set; }
        [JsonProperty("data")]
        public List<LocationDirectoryDto> Data { get; set; }
    }
}
