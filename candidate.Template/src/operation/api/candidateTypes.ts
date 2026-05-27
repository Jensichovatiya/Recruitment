export interface CandidateResponse {
  candidateId: number;
  id: string;
  fullName: string;
  email: string;
  phone: string;
  appliedFor: string;
  currentStage: string;
  rating: number;
  score: number;
  experience: string;
  locationName: string;
  appliedDate: string;
  aboutInfo: string;
  resumeUrl: string;
  evaluationHistory: EvaluationHistoryDto[];
  teamId?: number | null;
}

export interface EvaluationHistoryDto {
  stageId: number;
  stageName: string;
  processedBy: string;
  feedback: string;
  statusRating: number;
  timestamp: string;
  notes: CandidateNoteDto[];
}

export interface CandidateNoteDto {
  noteId: number;
  stageId: number;
  noteText: string;
  createdBy: string;
  createdDate: string;
}

export interface AddNoteRequest {
  candidateId: number;
  stageId: number;
  noteText: string;
  createdBy: string;
}

export interface MoveStageRequest {
  candidateId: number;
  stageId: number;
  rating: number;
  notes: string;
  processedBy: string;
}
