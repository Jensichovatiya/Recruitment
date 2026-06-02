import apiClient from './apiClient';
import { ApiResponse } from './pipelineManagerTypes';

export interface OfferRequest {
  offerId?: number;
  candidateId: number;
  jobId?: number;
  salaryPackage: string;
  joiningDate?: string; // ISO Date String
  expirationDate?: string; // ISO Date String
  status?: string;
  clientName?: string;
  processedBy?: string;
}

export interface OfferResponse {
  offerId: number;
  candidateId: number;
  jobId: number;
  salaryPackage: string;
  joiningDate: string;
  expirationDate: string;
  status: string;
  clientName: string;
  createdDate: string;
  updatedDate: string;
  processedBy: string;
}

export const offerService = {
  getById: (id: string | number) => 
    apiClient.get<ApiResponse<OfferResponse>>(`Offer/get/${id}`).then(r => r.data),
  
  getByCandidateId: (candidateId: string | number) => 
    apiClient.get<ApiResponse<OfferResponse>>(`Offer/candidate/${candidateId}`).then(r => r.data),

  save: (request: OfferRequest) => 
    apiClient.post<ApiResponse<OfferResponse>>('Offer/SaveOffer', request).then(r => r.data),

  delete: (id: string | number) => 
    apiClient.delete<ApiResponse<boolean>>(`Offer/delete/${id}`).then(r => r.data),
};
