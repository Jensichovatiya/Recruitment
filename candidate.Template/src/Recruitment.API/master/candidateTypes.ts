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

export interface InterviewRoundDto {
  interviewerName: string;
  interviewSchedule: string;
  location: string;
  isFeedbackSubmitted: boolean;
}

export interface ExperienceDto {
  experienceId: number;
  jobTitle: string;
  company: string;
  fromDate: string;
  toDate: string | null;
  isCurrent: boolean;
  description: string;
}

export interface EducationDto {
  educationId: number;
  institutionName: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string | null;
  isCurrentlyStudying: boolean;
  grade: string;
}

export interface CandidateResponse {
  id: string;
  candidateId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  linkedInUrl: string;
  currentStage: string;
  rating: number;
  skills: string[];
  evaluationHistory: EvaluationHistoryDto[];
  interviewRounds?: any[];
  experience: ExperienceDto[];
  educationList: EducationDto[];
  resumeUrl: string;
  appliedDate: string;
  initials: string;
  headInitials: string;
  fullName: string;
  aboutInfo: string;
  expectedSalary: number;
  currentSalary: number;
  totalExperienceYears: number;
  totalExperience: string;
  locationName: string;
  currentJobTitle: string;
  highestQualification: string;
  portfolioUrl?: string;
  source?: string;
  profileImage?: string;
}

export interface CandidateDirectoryDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  currentStage: string;
  appliedDate: string;
  initials: string;
  rating: number;
  source?: string;
  sourceFrom?: string;
  appliedJobId?: number;
  appliedFor?: string;
}

export interface MoveStageRequest {
  candidateId: number;
  stageId: number;
  rating: number;
  notes: string;
  processedBy: string;
}
