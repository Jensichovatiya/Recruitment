import apiClient from '../apiClient';
import { ApiResponse, LocationRequest, LocationResponse, LocationLookupsDto } from './locationTypes';

const locationService = {
  // Get all locations
  getAll: async (): Promise<ApiResponse<LocationResponse[]>> => {
    const response = await apiClient.get<ApiResponse<LocationResponse[]>>('Location/GetAllLocations');
    return response.data;
  },

  // Get location by ID
  getById: async (id: string | number): Promise<ApiResponse<LocationResponse>> => {
    const response = await apiClient.get<ApiResponse<LocationResponse>>(`Location/GetLocationById/${id}`);
    return response.data;
  },

  // Add or Edit location
  save: async (data: LocationRequest): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('Location/AddEditLocation', data);
    return response.data;
  },

  // Delete location
  delete: async (id: string | number): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(`Location/DeleteLocation/${id}`);
    return response.data;
  },

  // Get lookups for dropdowns (Types, Timezones)
  getLookups: async (): Promise<ApiResponse<LocationLookupsDto>> => {
    const response = await apiClient.get<ApiResponse<LocationLookupsDto>>('Location/lookups');
    return response.data;
  },

  // Get locations directory
  getDirectory: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>('Location/directory');
    return response.data;
  }
};

export default locationService;
