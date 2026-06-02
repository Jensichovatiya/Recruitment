export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
  errors?: string[];
}

export interface DesignationRequest {
  id?: string;
  designationId?: number;
  designationName: string;
  designationCode: string;
  departmentId: number | null;
  reportsToId: number | null;
  levelId: number | null;
  color: string;
  headcount: number | null;
  salaryRange: string;
  description: string;
  isActive: boolean;
  userActionBy?: string;
  sourceFrom?: string;
}

export interface DesignationDetailDto {
  id: string;
  designationId: number;
  designationName: string;
  designationCode: string;
  departmentId: number | null;
  departmentName: string;
  reportsToId: number | null;
  reportsToName: string;
  level: string;
  levelId: number | null;
  color: string;
  headcount: number | null;
  salaryRange: string;
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  createdBy: string;
  createdDate: string;
  updatedBy: string;
  updatedDate: string;
}

export interface LookupItemDto {
  id: string;
  name: string;
}

export interface DesignationLookupsDto {
  departments: LookupItemDto[];
  levels: LookupItemDto[];
  reportsTo: LookupItemDto[];
}
