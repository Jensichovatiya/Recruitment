import apiClient from './apiClient';
import { ApiResponse } from './pipelineManagerTypes';
import { CandidateResponse, AddNoteRequest, MoveStageRequest } from './candidateTypes';

export const candidateService = {
  getById: (id: string) => 
    apiClient.get<ApiResponse<CandidateResponse>>(`Candidate/get/${id}`).then(r => r.data),
  
  getAll: () => 
    apiClient.get<ApiResponse<CandidateResponse[]>>('Candidate/get-all').then(r => r.data),

  addNote: (request: AddNoteRequest) => 
    apiClient.post<ApiResponse<boolean>>('Candidate/AddNote', request).then(r => r.data),

  moveStage: (request: MoveStageRequest) => 
    apiClient.post<ApiResponse<boolean>>('Candidate/MoveStage', request).then(r => r.data),

  save: (request: any) => 
    apiClient.post<ApiResponse<any>>('Candidate/AddEditCandidate', request).then(r => r.data),

  delete: (id: string | number) => 
    apiClient.delete<ApiResponse<boolean>>(`Candidate/delete/${id}`).then(r => r.data),

  uploadResume: async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await apiClient.post<{ success: boolean, data: string }>('CareerSite/upload-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data.success ? response.data.data : null;
    } catch {
      return null;
    }
  },

  uploadProfileImage: async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'logo');
    try {
      const response = await apiClient.post<{ success: boolean, data: string }>('CareerSite/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data.success ? response.data.data : null;
    } catch {
      return null;
    }
  },

  downloadResume: async (url: string, candidateName: string) => {
    try {
      const baseUrl = import.meta.env.VITE_RECRUITMENT_API_URL;
      const downloadUrl = `${baseUrl}/api/CareerSite/download-resume?url=${encodeURIComponent(url)}&name=${encodeURIComponent(candidateName || 'Candidate')}`;
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      // It's already sent as an attachment from the server, but we can set target=_blank just in case
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Download failed:', error);
      throw error;
    }
  },
};
