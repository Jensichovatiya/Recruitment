import apiClient from './apiClient';
import { ApiResponse, PipelineDetailDto, PipelineRequest, PipelineLookupsDto } from './pipelineManagerTypes';

const pipelineManagerService = {
  // Get all pipelines (summary)
  getAll: async (params: string = ''): Promise<ApiResponse<PipelineDetailDto[]>> => {
    const response = await apiClient.get<ApiResponse<PipelineDetailDto[]>>(`Pipeline/GetAllPipelines${params}`);
    return response.data;
  },

  // Get a single pipeline by ID
  getById: async (id: number | string): Promise<ApiResponse<PipelineDetailDto>> => {
    const response = await apiClient.get<ApiResponse<PipelineDetailDto>>(`Pipeline/GetPipelineById/${id}`);
    return response.data;
  },

  // Create or Update pipeline
  save: async (data: PipelineRequest): Promise<ApiResponse<number>> => {
    const response = await apiClient.post<ApiResponse<number>>('Pipeline/AddEditPipeline', data);
    return response.data;
  },

  // Delete pipeline
  delete: async (id: number | string): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(`Pipeline/${id}`);
    return response.data;
  },

  // Get Dashboard Summary (Kanban board, analytics, etc.)
  getDashboardSummary: async (pipelineId?: number | string, jobId?: number | string): Promise<ApiResponse<any>> => {
    const params = new URLSearchParams();
    if (pipelineId) params.append('pipelineId', String(pipelineId));
    if (jobId) params.append('jobId', String(jobId));
    const response = await apiClient.get<ApiResponse<any>>(`Pipeline/dashboard-summary?${params.toString()}`);
    return response.data;
  },

  // Get lookups (Quizzes, Interview Types, etc.)
  getLookups: async (): Promise<ApiResponse<PipelineLookupsDto>> => {
    const response = await apiClient.get<ApiResponse<PipelineLookupsDto>>('Pipeline/pipeline-stage-lookups');
    return response.data;
  },

  // Get recent candidate movements
  getRecentMovements: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('Pipeline/recent-movements');
    return response.data;
  }
};

export default pipelineManagerService;
