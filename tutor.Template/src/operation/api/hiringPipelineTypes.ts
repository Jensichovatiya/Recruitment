
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

export interface PipelineStageDto {
  stageId: string | number;
  stageName: string;
  colorCode: string;
  orderIndex?: number;
  // Fallbacks for compatibility
  id?: string | number;
  name?: string;
  color?: string;
  quizId?: string;
  requireQuiz?: boolean;
  requireQuizAssessment?: boolean;
  interviewType?: string;
  requireInterview?: boolean;
  approver?: string;
  requireApproval?: boolean;
}

export interface PipelineDto {
  pipelineId: string | number;
  pipelineName: string;
  isDefault: boolean;
  jobsUsingCount: number;
  totalStages: number;
  stages: PipelineStageDto[];
  // Fallbacks for compatibility
  id?: string | number;
  name?: string;
  jobs?: number;
  isDefaultPipeline?: boolean;
  jobsCount?: number;
}

export interface PipelineRequest {
  pipelineId: number;
  name: string;
  isDefaultPipeline: boolean;
  stages: {
    stageId: number;
    name: string;
    colorCode: string;
    displayOrder: number;
    quizId?: string;
    requireQuiz?: boolean;
    interviewType?: string;
    requireInterview?: boolean;
    approver?: string;
    requireApproval?: boolean;
    slaHours?: number;
    autoRejectDays?: number;
  }[];
}
