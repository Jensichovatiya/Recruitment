import apiClient from './apiClient';

// ── Types ──────────────────────────────────────────────────────────────────

export interface ApplicationStageHistoryDto {
  stageId: number;
  stageName: string;
  colorCode: string;
  displayOrder: number;
  processedDate: string;
  processedBy: string;
  isCurrent: boolean;
}

export interface ApplicationInterviewDto {
  interviewId: number;
  jobId: number;
  interviewerName: string;
  interviewDate: string;
  startTime: string;
  endTime: string;
  location: string;
  isFeedbackSubmitted: boolean;
  title: string;
}

export interface MyApplicationDto {
  applicationId: number;
  candidateId: number;
  jobId: number;
  jobTitle: string;
  department: string;
  location: string;
  employmentType: string;
  /** Applied | Screening | Interview | Offer | Hired | Rejected */
  status: string;
  currentStage: string;
  currentStageId: number;
  stageColor: string;
  appliedDate: string;
  resumeUrl: string;
  rating: number;
  timeline: ApplicationStageHistoryDto[];
  interviews: ApplicationInterviewDto[];
}

export interface MyApplicationsResponseDto {
  candidateId: number;
  totalApplications: number;
  applications: MyApplicationDto[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  statusCode: number;
  totalRecords: number;
}

// ── Service ────────────────────────────────────────────────────────────────

const candidatePortalService = {
  /**
   * GET api/CandidatePortal/my-applications?email=<email>
   * Returns all job applications belonging to the logged-in candidate.
   * Does NOT touch the recruiter/HR candidate listing API.
   */
  getMyApplications: async (email: string): Promise<ApiResponse<MyApplicationsResponseDto>> => {
    const response = await apiClient.get<ApiResponse<MyApplicationsResponseDto>>(
      'CandidatePortal/my-applications',
      { params: { email } }
    );
    return response.data;
  },
};

export default candidatePortalService;
