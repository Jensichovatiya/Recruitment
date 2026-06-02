
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  totalRecords?: number;
}

export interface PipelineStageDto {
  id: number;
  name: string;
  color: string;
  order: number;
  slaHours: number;
  autoRejectDays: number;
  requireQuiz: boolean;
  quizId?: string;
  requireInterview: boolean;
  interviewType?: string;
  requireApproval: boolean;
  approver?: string;
  autoEmail: boolean;
  emailTemplate?: string;
  candidateCount: number;
  avgTimeInStage: number;
}

export interface PipelineDetailDto {
  pipelineId: number;
  name: string;
  description: string;
  isDefaultPipeline: boolean;
  isActive: boolean;
  stages: PipelineStageDto[];
  candidates: any[];
  totalInPipeline?: number;
  conversionRate?: number;
  avgTimePerStage?: number;
  bottleneckStageName?: string;
  defaultSlaHours?: number;
  autoRejectAfterDays?: number;
  enableSlaAlerts?: boolean;
  enableAutoReject?: boolean;
  emailOnStageChange?: boolean;
  notifyHiringManager?: boolean;
  dailyPipelineDigest?: boolean;
  minScoreToAdvance?: number;
  autoRejectBelowScore?: number;
  weightedScoring?: boolean;
  requireFeedbackPerStage?: boolean;
}

export interface PipelineRequest {
  pipelineId: number;
  name: string;
  description: string;
  isDefaultPipeline: boolean;
  isActive: boolean;
  stages: PipelineStageDto[];
}

export interface LookupItemDto {
  id: string
  name: string
}

export interface PipelineStageLookupsDto {
  stages: PipelineStageDto[]
  quizzes?: LookupItemDto[]
  interviewTypes?: LookupItemDto[]
  approverRoles?: LookupItemDto[]
}

export interface PipelineLookupsDto {
  quizzes: { id: string; name: string }[];
  interviewTypes: { id: string; name: string }[];
  approverRoles: { id: string; name: string }[];
  emailTemplates: { id: string; name: string }[];
}
