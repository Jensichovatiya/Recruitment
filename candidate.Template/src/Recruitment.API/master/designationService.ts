import apiClient from '../apiClient';
import { ApiResponse, DesignationDetailDto, DesignationRequest, DesignationLookupsDto } from './designationTypes';

const designationService = {
  // Get all designations
  getAll: async (): Promise<ApiResponse<DesignationDetailDto[]>> => {
    const response = await apiClient.get<ApiResponse<DesignationDetailDto[]>>('Designation/GetAllDesignations');
    return response.data;
  },

  // Get a single designation by ID
  getById: async (id: number | string): Promise<ApiResponse<DesignationDetailDto>> => {
    const response = await apiClient.get<ApiResponse<DesignationDetailDto>>(`Designation/GetDesignationById/${id}`);
    return response.data;
  },

  // Create or Update designation
  save: async (data: DesignationRequest): Promise<ApiResponse<number>> => {
    const response = await apiClient.post<ApiResponse<number>>('Designation/AddEditDesignation', data);
    return response.data;
  },

  // Delete designation
  delete: async (id: number | string): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(`Designation/DeleteDesignation/${id}`);
    return response.data;
  },

  // Get lookups for the designation form (Departments, Levels, Reports To)
  getLookups: async (): Promise<ApiResponse<DesignationLookupsDto>> => {
    const response = await apiClient.get<ApiResponse<DesignationLookupsDto>>('Designation/lookups');
    return response.data;
  }
};

export default designationService;
