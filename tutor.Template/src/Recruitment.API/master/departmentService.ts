import apiClient from '../apiClient';
import { ApiResponse, DepartmentRequest, DepartmentResponse, DepartmentLookupsDto, DepartmentDirectoryDto } from './departmentTypes';

const departmentService = {
  // Get all departments
  getAll: async (): Promise<ApiResponse<DepartmentResponse[]>> => {
    const response = await apiClient.get<ApiResponse<DepartmentResponse[]>>('Department/GetAllDepartments');
    return response.data;
  },

  // Get department by ID
  getById: async (id: string | number): Promise<ApiResponse<DepartmentResponse>> => {
    const response = await apiClient.get<ApiResponse<DepartmentResponse>>(`Department/GetDepartmentById/${id}`);
    return response.data;
  },

  // Add or Edit department
  save: async (data: DepartmentRequest): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('Department/AddEditDepartment', data);
    return response.data;
  },

  // Delete department
  delete: async (id: string | number): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(`Department/DeleteDepartment/${id}`);
    return response.data;
  },

  // Get lookups for dropdowns (Managers, Locations, Parent Departments)
  getLookups: async (excludeId?: number): Promise<ApiResponse<DepartmentLookupsDto>> => {
    const response = await apiClient.get<ApiResponse<DepartmentLookupsDto>>('Department/GetDepartmentLookups', {
      params: { excludeDepartmentId: excludeId }
    });
    return response.data;
  },

  // Get departments directory
  getDirectory: async (search?: string): Promise<ApiResponse<DepartmentDirectoryDto[]>> => {
    const response = await apiClient.get<ApiResponse<DepartmentDirectoryDto[]>>('Department/directory', {
      params: { searchTerm: search }
    });
    return response.data;
  }
};

export default departmentService;
