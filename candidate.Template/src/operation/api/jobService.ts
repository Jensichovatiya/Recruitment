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

  getJobPipeline: async (jobId: string | number): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>(`jobs/${jobId}/pipeline`);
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

  saveHiringTeam: async (data: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('Job/hiring-team', data);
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
    const response = await apiClient.get<ApiResponse<any[]>>('Job/boost-packages');
    return response.data;
  }
};

export default jobService;
