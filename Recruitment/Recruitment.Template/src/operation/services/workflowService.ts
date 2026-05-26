import eventOrchestrator from './eventOrchestrator';
import progressionGuards from './progressionGuards';
import { CandidateResponse } from '@/Recruitment.API/master/candidateTypes';

export const workflowService = {
  checkProgression: (candidate: CandidateResponse, targetStageId: number, targetStageName?: string, localEventCreated: boolean = false) => {
    return progressionGuards.canMoveStage(candidate, targetStageId, targetStageName, localEventCreated);
  },

  scheduleWorkflowEvent: async (params: {
    eventType: string;
    eventData: any;
    candidateId: number | string;
    stageId: number;
  }) => {
    return eventOrchestrator.scheduleEventAndLog(params);
  }
};

export default workflowService;
