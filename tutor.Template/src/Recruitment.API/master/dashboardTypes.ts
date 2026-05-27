export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: string[] | null;
  statusCode: number;
  correlationId: string | null;
  timestamp: string;
  totalRecords: number;
}

export interface DashboardStatsDto {
  openPositions: number;
  totalCandidates: number;
  hires: number;
  interviewsScheduled: number;
}

export interface HiringTrendDto {
  month: string;
  applied: number;
  shortlisted: number;
  hired: number;
}

export interface DepartmentOpeningsDto {
  department: string;
  count: number;
}

export interface CandidateSourceDto {
  source: string;
  count: number;
}

export interface DashboardChartsDto {
  hiringTrend: HiringTrendDto[];
  openingsByDepartment: DepartmentOpeningsDto[];
  candidateSources: CandidateSourceDto[];
}

export interface RecentApplicationDto {
  candidateName: string;
  role: string;
  department: string;
  stage: string;
  appliedTime: string;
}

export interface TopRecruiterDto {
  recruiterName: string;
  hiresMtd: number;
  pipelineCount: number;
  fillRate: number;
}

export interface DashboardTablesDto {
  recentApplications: RecentApplicationDto[];
  topRecruiters: TopRecruiterDto[];
}

export interface DashboardResponse {
  stats: DashboardStatsDto;
  charts: DashboardChartsDto;
  tables: DashboardTablesDto;
}
