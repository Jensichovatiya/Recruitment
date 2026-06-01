import { ReactNode } from "react";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
  errors?: string[];
  totalRecords?: number;
}

export interface LookupItemDto {
  id: string;
  name: string;
}

export interface EmployeeWorkExperienceDto {
  experienceId: number;
  jobTitle: string;
  company: string;
  fromDate: string | null;
  toDate: string | null;
  isCurrent: boolean;
  description: string;
}

export interface EmployeeEducationDto {
  educationId: number;
  institutionName: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string | null;
  endDate: string | null;
  isCurrentlyStudying: boolean;
}

export interface EmployeeDocumentDto {
  documentId: number;
  documentType: string;
  documentUrl: string;
  isVerified: boolean;
}

export interface EmployeeSkillDto {
  skillId: number;
  skillName: string;
}

export interface EmployeeRequest {
  id?: string;
  employeeId?: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth: string | null;
  address?: string;
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  department?: string;
  departmentId: number | null;
  designation?: string;
  designationId: number | null;
  employeeType: string;
  joiningDate: string | null;
  reportingManager?: string;
  managerId: number | null;
  profilePictureUrl?: string;
  locationId: number | null;
  teamId: number | null;
  relievingDate?: string | null;
  isActive: boolean;
  emergencyContactName: string;
  emergencyContactRelation: string;
  emergencyContactPhone: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  pfNumber: string;
  panNumber: string;
  basicSalary?: number | null;
  hra?: number | null;
  bonus?: number | null;
  uan?: string | null;
  esiNumber?: string | null;
  taxId?: string | null;
  workExperience?: EmployeeWorkExperienceDto[];
  education?: EmployeeEducationDto[];
  documents?: EmployeeDocumentDto[];
  skills?: EmployeeSkillDto[];
  userActionBy?: string;
  sourceFrom?: string;
}

export interface EmployeeResponse {
  status: ReactNode;
  id: string;
  employeeId: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth: string | null;
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  departmentId: number | null;
  departmentName: string;
  designationId: number | null;
  designationName: string;
  employeeType: string;
  joiningDate: string | null;
  managerId: number | null;
  managerName: string;
  profilePictureUrl: string;
  locationId: number | null;
  locationName: string;
  teamId: number | null;
  teamName: string;
  isActive: boolean;
  emergencyContactName: string;
  emergencyContactRelation: string;
  emergencyContactPhone: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  pfNumber: string;
  panNumber: string;
  basicSalary?: number | null;
  hra?: number | null;
  bonus?: number | null;
  uan?: string | null;
  esiNumber?: string | null;
  taxId?: string | null;
  workExperience: EmployeeWorkExperienceDto[];
  education: EmployeeEducationDto[];
  documents: EmployeeDocumentDto[];
  skills: EmployeeSkillDto[];
  resultStatus: number;
  resultMessage: string;
}

export interface EmploymentLookupsDto {
  locations: LookupItemDto[];
  departments: LookupItemDto[];
  teams: LookupItemDto[];
  designations: LookupItemDto[];
  employmentTypes: LookupItemDto[];
  managers: LookupItemDto[];
}

export interface EmployeeDirectoryDto {
  id: string;
  name: string;
  position: string;
  email: string;
  phone: string;
  team: string;
  joinDate: string;
  status: string;
}

export interface EmployeeActivityLog {
  activityDescription: string;
  timestamp: string;
}

export interface EmployeePersonalDetails {
  gender: string;
  maritalStatus: string;
  address: string;
  education: EmployeeEducationDto[];
  languages: string[];
  emergencyContactName: string;
  emergencyContactNumber: string;
  emergencyContactRelation: string;
}

export interface EmployeeProfessionalDetails {
  employeeId: number;
  employeeCode: string;
  employmentType: string;
  reportingTo: string;
  reportingToId: number | null;
  status: string;
}

export interface EmployeeBankDetails {
  bankName: string;
  accountNumber: string;
  ifsc: string;
  pan: string;
}

export interface EmployeeStatutoryInfo {
  pf: string;
  uan: string;
  esi: string;
  taxId: string;
}

export interface EmployeePayroll {
  basicSalary: number;
  hra: number;
  payFrequency: string;
  bonus: number;
  bankDetails: EmployeeBankDetails;
  statutoryInfo: EmployeeStatutoryInfo;
}

export interface EmployeeDetailResponse {
  basicInfo: EmployeeResponse;
  personalDetails: EmployeePersonalDetails;
  professionalDetails: EmployeeProfessionalDetails;
  payroll: EmployeePayroll;
  activityLog: EmployeeActivityLog[];
}
