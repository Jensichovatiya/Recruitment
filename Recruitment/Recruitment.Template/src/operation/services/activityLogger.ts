import candidateService from '@/Recruitment.API/master/candidateService';

export const activityLogger = {
  logEventCreated: async (params: {
    candidateId: number | string;
    stageId: number;
    eventType: string;
    eventTitle: string;
    eventDate?: string;
    eventTime?: string;
  }) => {
    const { candidateId, stageId, eventType, eventTitle, eventDate, eventTime } = params;
    
    // Format the log text nicely
    const typeLabel = eventType.charAt(0).toUpperCase() + eventType.slice(1);
    let noteText = `[Scheduled Event] ${typeLabel}: ${eventTitle}`;
    if (eventDate) {
      noteText += ` on ${new Date(eventDate).toLocaleDateString()}`;
    }
    if (eventTime) {
      noteText += ` at ${eventTime}`;
    }

    try {
      const res = await candidateService.addNote({
        candidateId: Number(candidateId),
        stageId,
        noteText,
        createdBy: 'Admin'
      });
      return res;
    } catch (error) {
      console.error('Failed to log event in candidate history:', error);
      throw error;
    }
  }
};

export default activityLogger;
