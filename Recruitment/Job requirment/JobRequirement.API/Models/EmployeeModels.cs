using Newtonsoft.Json;

namespace JobRequirement.API.Models
{
    public class EmployeeWorkExperienceDto
    {
        [JsonProperty("experienceId")]
        public long ExperienceId { get; set; }
        [JsonProperty("jobTitle")]
        public string JobTitle { get; set; }
        [JsonProperty("company")]
        public string Company { get; set; }
        [JsonProperty("fromDate")]
        public DateTime? FromDate { get; set; }
        [JsonProperty("toDate")]
        public DateTime? ToDate { get; set; }
        [JsonProperty("isCurrent")]
        public bool? IsCurrent { get; set; }
        [JsonProperty("description")]
        public string Description { get; set; }
    }

    public class EmployeeEducationDto
    {
        [JsonProperty("educationId")]
        public long EducationId { get; set; }
        [JsonProperty("institutionName")]
        public string InstitutionName { get; set; }
        [JsonProperty("degree")]
        public string Degree { get; set; }
        [JsonProperty("fieldOfStudy")]
        public string FieldOfStudy { get; set; }
        [JsonProperty("startDate")]
        public DateTime? StartDate { get; set; }
        [JsonProperty("endDate")]
        public DateTime? EndDate { get; set; }
        [JsonProperty("isCurrentlyStudying")]
        public bool? IsCurrentlyStudying { get; set; }
    }

    public class EmployeeDocumentDto
    {
        [JsonProperty("documentId")]
        public long DocumentId { get; set; }
        [JsonProperty("documentType")]
        public string DocumentType { get; set; }
        [JsonProperty("documentUrl")]
        public string DocumentUrl { get; set; }
        [JsonProperty("isVerified")]
        public bool? IsVerified { get; set; }
    }

    public class EmployeeSkillDto
    {
        [JsonProperty("skillId")]
        public long SkillId { get; set; }
        [JsonProperty("skillName")]
        public string SkillName { get; set; }
    }

    public class EmploymentLookupsDto
    {
        [JsonProperty("locations")]
        public List<LookupItemDto> Locations { get; set; }
        [JsonProperty("departments")]
        public List<LookupItemDto> Departments { get; set; }
        [JsonProperty("teams")]
        public List<LookupItemDto> Teams { get; set; }
        [JsonProperty("designations")]
        public List<LookupItemDto> Designations { get; set; }
        [JsonProperty("employmentTypes")]
        public List<LookupItemDto> EmploymentTypes { get; set; }
        [JsonProperty("managers")]
        public List<LookupItemDto> Managers { get; set; }
    }

    public class EmployeeRequest
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        [JsonProperty("employeeId")]
        public long? EmployeeId { get; set; }
        [JsonProperty("employeeCode")]
        public string EmployeeCode { get; set; }
        [JsonProperty("firstName")]
        public string FirstName { get; set; }
        [JsonProperty("lastName")]
        public string LastName { get; set; }
        [JsonProperty("email")]
        public string Email { get; set; }
        [JsonProperty("phone")]
        public string Phone { get; set; }
        [JsonProperty("gender")]
        public string Gender { get; set; }
        [JsonProperty("dateOfBirth")]
        public DateTime? DateOfBirth { get; set; }
        [JsonProperty("address")]
        public string Address { get; set; }
        [JsonProperty("addressLine1")]
        public string AddressLine1 { get; set; }
        [JsonProperty("city")]
        public string City { get; set; }
        [JsonProperty("state")]
        public string State { get; set; }
        [JsonProperty("zipCode")]
        public string ZipCode { get; set; }
        [JsonProperty("country")]
        public string Country { get; set; }
        [JsonProperty("department")]
        public string Department { get; set; }
        [JsonProperty("departmentId")]
        public long? DepartmentId { get; set; }
        [JsonProperty("designation")]
        public string Designation { get; set; }
        [JsonProperty("designationId")]
        public long? DesignationId { get; set; }
        [JsonProperty("employeeType")]
        public string EmployeeType { get; set; }
        [JsonProperty("joiningDate")]
        public DateTime? JoiningDate { get; set; }
        [JsonProperty("reportingManager")]
        public string ReportingManager { get; set; }
        [JsonProperty("managerId")]
        public long? ManagerId { get; set; }
        [JsonProperty("profilePictureUrl")]
        public string ProfilePictureUrl { get; set; }
        [JsonProperty("locationId")]
        public long? LocationId { get; set; }
        [JsonProperty("teamId")]
        public long? TeamId { get; set; }
        [JsonProperty("relievingDate")]
        public DateTime? RelievingDate { get; set; }
        [JsonProperty("isActive")]
        public bool? IsActive { get; set; }
        [JsonProperty("emergencyContactName")]
        public string EmergencyContactName { get; set; }
        [JsonProperty("emergencyContactRelation")]
        public string EmergencyContactRelation { get; set; }
        [JsonProperty("emergencyContactPhone")]
        public string EmergencyContactPhone { get; set; }
        [JsonProperty("bankName")]
        public string BankName { get; set; }
        [JsonProperty("accountHolderName")]
        public string AccountHolderName { get; set; }
        [JsonProperty("accountNumber")]
        public string AccountNumber { get; set; }
        [JsonProperty("ifscCode")]
        public string IFSCCode { get; set; }
        [JsonProperty("pfNumber")]
        public string PFNumber { get; set; }
        [JsonProperty("panNumber")]
        public string PANNumber { get; set; }

        [JsonProperty("basicSalary")]
        public decimal? BasicSalary { get; set; }
        [JsonProperty("hra")]
        public decimal? HRA { get; set; }
        [JsonProperty("bonus")]
        public decimal? Bonus { get; set; }
        [JsonProperty("uan")]
        public string? UAN { get; set; }
        [JsonProperty("esiNumber")]
        public string? ESINumber { get; set; }
        [JsonProperty("taxId")]
        public string? TaxID { get; set; }
        [JsonProperty("workExperience")]
        public List<EmployeeWorkExperienceDto> WorkExperience { get; set; }
        [JsonProperty("education")]
        public List<EmployeeEducationDto> Education { get; set; }
        [JsonProperty("documents")]
        public List<EmployeeDocumentDto> Documents { get; set; }
        [JsonProperty("skills")]
        public List<EmployeeSkillDto> Skills { get; set; }

        [JsonProperty("userActionBy")]
        public string UserActionBy { get; set; }
        [JsonProperty("sourceFrom")]
        public string SourceFrom { get; set; }
    }

    public class EmployeeResponse
    {
        [JsonProperty("id")]
        [System.Text.Json.Serialization.JsonPropertyName("id")]
        public string Guid { get; set; }
        [JsonProperty("employeeId")]
        public long EmployeeId { get; set; }
        [JsonProperty("employeeCode")]
        public string EmployeeCode { get; set; }
        [JsonProperty("firstName")]
        public string FirstName { get; set; }
        [JsonProperty("lastName")]
        public string LastName { get; set; }
        [JsonProperty("email")]
        public string Email { get; set; }
        [JsonProperty("phone")]
        public string Phone { get; set; }
        [JsonProperty("gender")]
        public string Gender { get; set; }
        [JsonProperty("dateOfBirth")]
        public DateTime? DateOfBirth { get; set; }
        [JsonProperty("address")]
        public string Address { get; set; }
        [JsonProperty("addressLine1")]
        public string AddressLine1 { get; set; }
        [JsonProperty("city")]
        public string City { get; set; }
        [JsonProperty("state")]
        public string State { get; set; }
        [JsonProperty("zipCode")]
        public string ZipCode { get; set; }
        [JsonProperty("country")]
        public string Country { get; set; }
        [JsonProperty("department")]
        public string Department { get; set; }
        [JsonProperty("departmentId")]
        public long? DepartmentId { get; set; }
        [JsonProperty("departmentName")]
        public string DepartmentName { get; set; }
        [JsonProperty("designation")]
        public string Designation { get; set; }
        [JsonProperty("designationId")]
        public long? DesignationId { get; set; }
        [JsonProperty("designationName")]
        public string DesignationName { get; set; }
        [JsonProperty("employeeType")]
        public string EmployeeType { get; set; }
        [JsonProperty("joiningDate")]
        public DateTime? JoiningDate { get; set; }
        [JsonProperty("reportingManager")]
        public string ReportingManager { get; set; }
        [JsonProperty("managerId")]
        public long? ManagerId { get; set; }
        [JsonProperty("managerName")]
        public string ManagerName { get; set; }
        [JsonProperty("profilePictureUrl")]
        public string ProfilePictureUrl { get; set; }

        // Employment Details
        [JsonProperty("locationId")]
        public long? LocationId { get; set; }
        [JsonProperty("locationName")]
        public string LocationName { get; set; }
        [JsonProperty("teamId")]
        public long? TeamId { get; set; }
        [JsonProperty("teamName")]
        public string TeamName { get; set; }
        [JsonProperty("relievingDate")]
        public DateTime? RelievingDate { get; set; }
        [JsonProperty("isActive")]
        public bool? IsActive { get; set; }
        
        // Emergency Contact
        [JsonProperty("emergencyContactName")]
        public string EmergencyContactName { get; set; }
        [JsonProperty("emergencyContactRelation")]
        public string EmergencyContactRelation { get; set; }
        [JsonProperty("emergencyContactPhone")]
        public string EmergencyContactPhone { get; set; }

        // Bank & Payroll
        [JsonProperty("bankName")]
        public string BankName { get; set; }
        [JsonProperty("accountHolderName")]
        public string AccountHolderName { get; set; }
        [JsonProperty("accountNumber")]
        public string AccountNumber { get; set; }
        [JsonProperty("ifscCode")]
        public string IFSCCode { get; set; }
        [JsonProperty("pfNumber")]
        public string PFNumber { get; set; }
        [JsonProperty("panNumber")]
        public string PANNumber { get; set; }

        [JsonProperty("basicSalary")]
        public decimal? BasicSalary { get; set; }
        [JsonProperty("hra")]
        public decimal? HRA { get; set; }
        [JsonProperty("bonus")]
        public decimal? Bonus { get; set; }
        [JsonProperty("uan")]
        public string? UAN { get; set; }
        [JsonProperty("esiNumber")]
        public string? ESINumber { get; set; }
        [JsonProperty("taxId")]
        public string? TaxID { get; set; }
        [JsonProperty("workExperience")]
        public List<EmployeeWorkExperienceDto> WorkExperience { get; set; }
        [JsonProperty("education")]
        public List<EmployeeEducationDto> Education { get; set; }
        [JsonProperty("documents")]
        public List<EmployeeDocumentDto> Documents { get; set; }
        [JsonProperty("skills")]
        public List<EmployeeSkillDto> Skills { get; set; }

        public bool? IsDeleted { get; set; }
        public string CreatedBy { get; set; }
        public DateTime? CreatedDate { get; set; }
        public string UpdatedBy { get; set; }
        public DateTime? UpdatedDate { get; set; }
        public string CreatedFrom { get; set; }
        public string UpdatedFrom { get; set; }
        public string SourceFrom { get; set; }
        public int ResultStatus { get; set; }
        public string ResultMessage { get; set; }
    }

    public class EmployeeDirectoryDto
    {
        [JsonProperty("id")]
        public string Id { get; set; }
        [JsonProperty("name")]
        public string Name { get; set; }
        [JsonProperty("position")]
        public string Position { get; set; }
        [JsonProperty("email")]
        public string Email { get; set; }
        [JsonProperty("phone")]
        public string Phone { get; set; }
        [JsonProperty("team")]
        public string Team { get; set; }
        [JsonProperty("joinDate")]
        public string JoinDate { get; set; }
        [JsonProperty("status")]
        public string Status { get; set; }

        // UI Detail Fields Added
        [JsonProperty("avatar")]
        public string Avatar { get; set; }
        [JsonProperty("department")]
        public string Department { get; set; }
        [JsonProperty("employeeId")]
        public string EmployeeId { get; set; }
        [JsonProperty("jobTitle")]
        public string JobTitle { get; set; }
        [JsonProperty("employmentType")]
        public string EmploymentType { get; set; }
        [JsonProperty("language")]
        public string Language { get; set; }
        [JsonProperty("gender")]
        public string Gender { get; set; }
        [JsonProperty("education")]
        public string Education { get; set; }
        [JsonProperty("maritalStatus")]
        public string MaritalStatus { get; set; }
        [JsonProperty("emergencyContact")]
        public string EmergencyContact { get; set; }
        [JsonProperty("address")]
        public string Address { get; set; }
        [JsonProperty("dateJoined")]
        public string DateJoined { get; set; }
    }

    public class EmployeeSearchRequest
    {
        [JsonProperty("searchTerm")]
        public string SearchTerm { get; set; }
        [JsonProperty("department")]
        public string Department { get; set; }
        [JsonProperty("designation")]
        public string Designation { get; set; }
        [JsonProperty("jobId")]
        public long? JobId { get; set; }
        [JsonProperty("pageNumber")]
        public int PageNumber { get; set; } = 1;
        [JsonProperty("pageSize")]
        public int PageSize { get; set; } = 20;
    }

    public class EmployeeSearchResponse
    {
        [JsonProperty("id")]
        public string Guid { get; set; }
        [JsonProperty("employeeId")]
        public long EmployeeId { get; set; }
        [JsonProperty("fullName")]
        public string FullName { get; set; }
        [JsonProperty("designation")]
        public string Designation { get; set; }
        [JsonProperty("department")]
        public string Department { get; set; }
        [JsonProperty("profileImage")]
        public string ProfileImage { get; set; }
        [JsonProperty("email")]
        public string Email { get; set; }
        [JsonProperty("phone")]
        public string Phone { get; set; }
        [JsonProperty("isAlreadyAdded")]
        public bool IsAlreadyAdded { get; set; }
    }

    public class EmployeeDetailResponse
    {
        [JsonProperty("basicInfo")]
        public EmployeeResponse BasicInfo { get; set; }
        [JsonProperty("personalDetails")]
        public EmployeePersonalDetails PersonalDetails { get; set; }
        [JsonProperty("professionalDetails")]
        public EmployeeProfessionalDetails ProfessionalDetails { get; set; }
        [JsonProperty("payroll")]
        public EmployeePayroll Payroll { get; set; }
        [JsonProperty("activityLog")]
        public List<EmployeeActivityLog> ActivityLog { get; set; }
        [JsonProperty("filterLookups")]
        public EmployeeFilterLookups FilterLookups { get; set; }
    }

    public class EmployeePersonalDetails
    {
        [JsonProperty("gender")]
        public string Gender { get; set; }
        [JsonProperty("maritalStatus")]
        public string MaritalStatus { get; set; }
        [JsonProperty("address")]
        public string Address { get; set; }
        [JsonProperty("education")]
        public List<EmployeeEducationDto> Education { get; set; }
        [JsonProperty("languages")]
        public List<string> Languages { get; set; }
        [JsonProperty("emergencyContactName")]
        public string EmergencyContactName { get; set; }
        [JsonProperty("emergencyContactNumber")]
        public string EmergencyContactNumber { get; set; }
        [JsonProperty("emergencyContactRelation")]
        public string EmergencyContactRelation { get; set; }
    }

    public class EmployeeProfessionalDetails
    {
        [JsonProperty("employeeId")]
        public long EmployeeId { get; set; }
        [JsonProperty("employeeCode")]
        public string EmployeeCode { get; set; }
        [JsonProperty("employmentType")]
        public string EmploymentType { get; set; }
        [JsonProperty("reportingTo")]
        public string ReportingTo { get; set; }
        [JsonProperty("reportingToId")]
        public long? ReportingToId { get; set; }
        [JsonProperty("status")]
        public string Status { get; set; }
    }

    public class EmployeePayroll
    {
        [JsonProperty("basicSalary")]
        public decimal BasicSalary { get; set; }
        [JsonProperty("hra")]
        public decimal HRA { get; set; }
        [JsonProperty("payFrequency")]
        public string PayFrequency { get; set; }
        [JsonProperty("bonus")]
        public decimal Bonus { get; set; }
        [JsonProperty("bankDetails")]
        public EmployeeBankDetails BankDetails { get; set; }
        [JsonProperty("statutoryInfo")]
        public EmployeeStatutoryInfo StatutoryInfo { get; set; }
    }

    public class EmployeeBankDetails
    {
        [JsonProperty("bankName")]
        public string BankName { get; set; }
        [JsonProperty("accountNumber")]
        public string AccountNumber { get; set; }
        [JsonProperty("ifsc")]
        public string IFSC { get; set; }
        [JsonProperty("pan")]
        public string PAN { get; set; }
    }

    public class EmployeeStatutoryInfo
    {
        [JsonProperty("pf")]
        public string PF { get; set; }
        [JsonProperty("uan")]
        public string UAN { get; set; }
        [JsonProperty("esi")]
        public string ESI { get; set; }
        [JsonProperty("taxId")]
        public string TaxId { get; set; }
    }

    public class EmployeeActivityLog
    {
        [JsonProperty("activityDescription")]
        public string ActivityDescription { get; set; }
        [JsonProperty("timestamp")]
        public string Timestamp { get; set; }
    }

    public class EmployeeFilterLookups
    {
        [JsonProperty("teams")]
        public List<LookupItemDto> Teams { get; set; }
        [JsonProperty("statuses")]
        public List<LookupItemDto> Statuses { get; set; }
    }

    public class EmployeeEditResponseDto
    {
        [JsonProperty("employee")]
        public EmployeeResponse Employee { get; set; }
        [JsonProperty("lookups")]
        public EmploymentLookupsDto Lookups { get; set; }
    }
}
