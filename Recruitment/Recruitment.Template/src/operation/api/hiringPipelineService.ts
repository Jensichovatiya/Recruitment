import apiClient from './apiClient';
import { ApiResponse, PipelineDto, PipelineRequest } from './hiringPipelineTypes';

const hiringPipelineService = {
  getAll: async (params: string = ''): Promise<ApiResponse<PipelineDto[]>> => {
    const response = await apiClient.get<ApiResponse<PipelineDto[]>>(`Pipeline/GetAllPipelines${params}`);
    return response.data;
  },

  getById: async (id: string | number): Promise<ApiResponse<PipelineDto>> => {
    const response = await apiClient.get<ApiResponse<PipelineDto>>(`Pipeline/GetPipelineById/${id}`);
    return response.data;
  },

  save: async (data: PipelineRequest): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>('Pipeline/AddEditPipeline', data);
    return response.data;
  },

  delete: async (id: string | number): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(`Pipeline/DeletePipeline/${id}`);
    return response.data;
  },

  duplicate: async (id: string | number): Promise<ApiResponse<string>> => {
    const response = await apiClient.post<ApiResponse<string>>(`Pipeline/duplicate/${id}`);
    return response.data;
  }
};

export default hiringPipelineService;
