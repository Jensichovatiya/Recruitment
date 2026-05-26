import { CandidateResponse } from '@/Recruitment.API/master/candidateTypes';

export const progressionGuards = {
  /**
   * Checks if candidate is allowed to move to the next stage.
   * If next stage is "Technical Round" (stageId 4), they must have an event scheduled.
   */
  canMoveStage: (candidate: CandidateResponse, targetStageId: number, targetStageName?: string, localEventCreated: boolean = false): { allowed: boolean; message?: string } => {
    const isTechnicalRound = targetStageId === 4 || (targetStageName && targetStageName.toLowerCase().trim() === 'technical round');
    
    if (!isTechnicalRound) {
      return { allowed: true };
    }

    // If they have created an event in the current UI session, allow
    if (localEventCreated) {
      return { allowed: true };
    }

    // Check if the candidate has interview rounds scheduled
    if (candidate.interviewRounds && candidate.interviewRounds.length > 0) {
      return { allowed: true };
    }

    // Check if evaluation history contains a scheduled event note
    if (candidate.evaluationHistory) {
      const hasScheduledNote = candidate.evaluationHistory.some(history => {
        // Check stage notes for keyword 'Scheduled' or similar
        const notesHaveScheduled = history.notes?.some(n => 
          n.noteText.toLowerCase().includes('scheduled') || 
          n.noteText.toLowerCase().includes('created event')
        );
        
        // Also check stage feedback text itself
        const feedbackHasScheduled = history.feedback?.toLowerCase().includes('scheduled') || 
                                     history.feedback?.toLowerCase().includes('created event');
                                     
        return notesHaveScheduled || feedbackHasScheduled;
      });

      if (hasScheduledNote) {
        return { allowed: true };
      }
    }

    return {
      allowed: false,
      message: 'Before moving to Technical Round, you must schedule an event (Interview, Meeting, Appointment, Todo, Onboarding).'
    };
  }
};

export default progressionGuards;
