import apiClient from '../apiClient';
import { ApiResponse, EmployeeRequest, EmployeeResponse, EmploymentLookupsDto, EmployeeDirectoryDto, EmployeeDetailResponse } from './employeeTypes';

const employeeService = {
  // Get all employees
  getAll: async (): Promise<ApiResponse<EmployeeResponse[]>> => {
    const response = await apiClient.get<ApiResponse<EmployeeResponse[]>>('Employee/GetAllEmployees');
    return response.data;
  },

  // Get employee by ID
  getById: async (id: string | number): Promise<ApiResponse<EmployeeDetailResponse>> => {
    const response = await apiClient.get<ApiResponse<EmployeeDetailResponse>>(`Employee/${id}`);
    return response.data;
  },

  // Add or Edit employee
  save: async (data: EmployeeRequest, profilePhoto?: File | null, idProofs?: File[], resume?: File | null): Promise<ApiResponse<any>> => {
    const formData = new FormData();
    formData.append('requestJson', JSON.stringify(data));
    if (profilePhoto) {
      formData.append('profilePhoto', profilePhoto);
    }
    if (resume) {
      formData.append('resume', resume);
    }
    if (idProofs && idProofs.length > 0) {
      idProofs.forEach(file => {
        formData.append('idProofs', file);
      });
    }
    const response = await apiClient.post<ApiResponse<any>>('Employee/AddEditEmployee', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Delete employee
  delete: async (id: string | number): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(`Employee/DeleteEmployee/${id}`);
    return response.data;
  },

  // Get employment lookups (Locations, Departments, Managers, etc.)
  getLookups: async (): Promise<ApiResponse<EmploymentLookupsDto>> => {
    const response = await apiClient.get<ApiResponse<EmploymentLookupsDto>>('Employee/lookups');
    return response.data;
  },

  // Get employee directory with filters
  getDirectory: async (params: {
    search?: string;
    team?: string;
    department?: string;
    designation?: string;
    pageNumber?: number;
    pageSize?: number;
  }): Promise<ApiResponse<EmployeeDirectoryDto[]>> => {
    const response = await apiClient.get<ApiResponse<EmployeeDirectoryDto[]>>('Employee/directory', {
      params
    });
    return response.data;
  }
};

export default employeeService;
