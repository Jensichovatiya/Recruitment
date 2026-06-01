import apiClient from './apiClient';
import { ApiResponse } from './hiringPipelineTypes';

export interface JobListItem {
  id: string;
  jobId: number;
  jobTitle: string;
  department: string;
  location: string;
  type: string;
  status: string;
  applicants: number;
  newApplicants: number;
  shortlisted: number;
  postedDate: string;
  priority: string;
  hiringManager: string;
  isBoosted?: boolean;
}

const jobService = {
  getAll: async (): Promise<ApiResponse<JobListItem[]>> => {
    const response = await apiClient.get<ApiResponse<JobListItem[]>>('Job/GetAllJobs');
    return response.data;
  },

  getById: async (id: string | number): Promise<ApiResponse<JobListItem>> => {
    const response = await apiClient.get<ApiResponse<JobListItem>>(`Job/GetJobById/${id}`);
    return response.data;
  },
  
  getPipelineCandidates: async (jobId: string | number): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>(`Job/GetJobPipelineCandidates/${jobId}`);
    return response.data;
  },

  getTimeline: async (jobId: string | number): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>(`Job/GetJobTimeline/${jobId}`);
    return response.data;
  },

  getHiringTeam: async (jobId: string | number): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>(`Job/GetJobHiringTeam/${jobId}`);
    return response.data;
  },

  saveHiringTeam: async (jobId: number, employeeIds: number[]): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('Job/SaveHiringTeam', { jobId, employeeIds });
    return response.data;
  },

  save: async (data: any): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>('Job/AddEditJob', data);
    return response.data;
  },

  getAllPipelines: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('Pipeline/GetAllPipelines');
    return response.data;
  },

  getLookups: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>('Job/job-lookups');
    return response.data;
  },

  savePipeline: async (data: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('Pipeline/AddEditPipeline', data);
    return response.data;
  },

  updateJobPipeline: async (jobId: number, pipelineId: number): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('Job/UpdateJobPipeline', { jobId, pipelineId });
    return response.data;
  },

  saveScreeningQuestions: async (jobId: number, questions: string[]): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>('Job/SaveScreeningQuestions', { jobId, questions });
    return response.data;
  },

  getScreeningQuestions: async (jobId: string | number): Promise<ApiResponse<string[]>> => {
    const response = await apiClient.get<ApiResponse<string[]>>(`Job/GetScreeningQuestions/${jobId}`);
    return response.data;
  },

  getBoostPackages: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('Job/GetBoostPackages');
    return response.data;
  },

  getJobNotes: async (jobId: string | number): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>(`Job/${jobId}/notes`);
    return response.data;
  },

  addJobNote: async (jobId: string | number, noteText: string): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>(`Job/${jobId}/notes`, { noteText });
    return response.data;
  },

  deleteJobNote: async (jobId: string | number, noteId: string | number): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(`Job/${jobId}/notes/${noteId}`);
    return response.data;
  },

  removeHiringTeamMember: async (jobId: string | number, memberId: string | number): Promise<ApiResponse<boolean>> => {
    // There is no explicit DELETE endpoint currently, but we can reuse saveHiringTeam with updated array
    // A better approach is added in API, but for now we might mock or use a generic call
    const response = await apiClient.delete<ApiResponse<boolean>>(`Job/${jobId}/hiring-team/${memberId}`);
    return response.data;
  },

  getApplicationFormDetails: async (jobId: string | number): Promise<any> => {
    // Note: Since a consolidated backend API might not exist yet, we can fetch all in parallel here if needed,
    // or call the backend if we created one. We'll assume the backend doesn't have a consolidated one and just use existing.
    // For now, this is a placeholder that frontend will use
    const res = await apiClient.get<ApiResponse<any>>(`Job/${jobId}/application-form`).catch(() => null);
    return res?.data?.data || { formFields: [], screeningQuestions: [], scorecardCriteria: [] };
  },

  getJobPipelineDetails: async (jobId: string | number): Promise<any> => {
    const res = await apiClient.get<ApiResponse<any>>(`Job/${jobId}/pipeline`).catch(() => null);
    return res?.data?.data || null;
  }
};

export default jobService;
