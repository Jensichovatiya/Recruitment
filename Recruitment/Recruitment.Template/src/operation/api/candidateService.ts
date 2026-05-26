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
};
