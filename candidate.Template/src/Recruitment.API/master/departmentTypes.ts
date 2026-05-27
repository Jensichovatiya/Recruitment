export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
  errors?: string[];
  totalRecords?: number;
}

export interface DepartmentRequest {
  id?: string;
  departmentId?: number;
  departmentName: string;
  departmentCode: string;
  headManagerId: number | null;
  locationId: number | null;
  parentDepartmentId: number | null;
  color: string;
  employeeCount: number | null;
  description: string;
  isActive: boolean;
  userActionBy?: string;
  sourceFrom?: string;
}

export interface DepartmentResponse {
  id: string;
  departmentId: number;
  departmentName: string;
  departmentCode: string;
  headManagerId: number | null;
  managerId: number | null;
  locationId: number | null;
  parentDepartmentId: number | null;
  color: string;
  employeeCount: number | null;
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  createdBy: string;
  createdDate: string;
  updatedBy: string;
  updatedDate: string;
  sourceFrom: string;
  headName?: string;
  headInitials?: string;
  locationName?: string;
  resultStatus: number;
  resultMessage: string;
}

export interface LookupItemDto {
  id: string;
  name: string;
}

export interface DepartmentLookupsDto {
  managers: LookupItemDto[];
  locations: LookupItemDto[];
  parentDepartments: LookupItemDto[];
}

export interface SubDepartmentDto {
  name: string;
  manager: string;
  location: string;
  employeeCount: number;
}

export interface DepartmentDirectoryDto {
  id: string;
  departmentName: string;
  manager: string;
  managerInitials: string;
  location: string;
  employeeCount: number;
  color: string;
  subDepartments: SubDepartmentDto[];
}
