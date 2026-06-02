export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
  errors?: string[];
}

export interface LocationRequest {
  id?: string;
  locationId?: number;
  locationCode: string;
  locationName: string;
  type: string;
  streetAddress: string;
  zipCode: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  email: string;
  timeZone: string;
  employeeCount: number | null;
  isActive: boolean;
  userActionBy?: string;
  sourceFrom?: string;
}

export interface LocationResponse {
  locationId: number;
  locationCode: string;
  locationName: string;
  type: string;
  streetAddress: string;
  zipCode: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  email: string;
  timeZone: string;
  employeeCount: number | null;
  isActive: boolean;
  isDeleted: boolean;
  createdBy: string;
  createdDate: string;
  updatedBy: string;
  updatedDate: string;
  sourceFrom: string;
  resultStatus: number;
  resultMessage: string;
}

export interface LookupItemDto {
  id: string;
  name: string;
}

export interface LocationLookupsDto {
  locationTypes: LookupItemDto[];
  timezones: LookupItemDto[];
}
