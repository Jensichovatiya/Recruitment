import apiClient from '../apiClient';
import { ApiResponse, CandidateResponse, CandidateDirectoryDto } from './candidateTypes';

const candidateService = {
  getDirectory: async (params: {
    search?: string;
    pageNumber?: number;
    pageSize?: number;
  }): Promise<ApiResponse<CandidateDirectoryDto[]>> => {
    const response = await apiClient.get<ApiResponse<CandidateDirectoryDto[]>>('Candidate/dashboard', {
      params
    });
    return response.data;
  },

  getById: async (id: string | number): Promise<ApiResponse<CandidateResponse>> => {
    const response = await apiClient.get<ApiResponse<CandidateResponse>>(`Candidate/get/${id}`);
    return response.data;
  },

  add: async (data: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('Candidate/AddEditCandidate', data);
    return response.data;
  },

  update: async (data: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('Candidate/AddEditCandidate', data);
    return response.data;
  },

  delete: async (id: string | number): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(`Candidate/delete/${id}`);
    return response.data;
  },

  moveStage: async (data: any): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>('Candidate/MoveStage', data);
    return response.data;
  },

  addNote: async (data: any): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>('Candidate/AddNote', data);
    return response.data;
  },

  updateStageRating: async (data: any): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>('Candidate/UpdateStageRating', data);
    return response.data;
  }
};

export default candidateService;
