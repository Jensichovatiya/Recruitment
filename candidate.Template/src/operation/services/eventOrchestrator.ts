import decoupledCalendarService from './decoupledCalendarService';
import activityLogger from './activityLogger';

export const eventOrchestrator = {
  scheduleEventAndLog: async (params: {
    eventType: string;
    eventData: any;
    candidateId: number | string;
    stageId: number;
  }) => {
    const { eventType, eventData, candidateId, stageId } = params;

    // 1. Save event (calendar API call)
    const saveRes = await decoupledCalendarService.saveEvent(eventType, eventData);
    if (!saveRes.success) {
      return { success: false, message: saveRes.message || 'Failed to save event' };
    }

    // 2. Extract title, date, time for logger
    const eventTitle = eventData.title || 'Event';
    const eventDate = eventData.interviewDate || eventData.meetingDate || eventData.onboardingDate || eventData.todoDate || eventData.deadlineDate || eventData.appointmentDate || eventData.startDateTime;
    const eventTime = eventData.startTime;

    // 3. Log event creation in candidate details notes timeline
    try {
      await activityLogger.logEventCreated({
        candidateId,
        stageId,
        eventType,
        eventTitle,
        eventDate,
        eventTime
      });
    } catch (logError) {
      console.warn('Logging event to candidate history failed but event was saved:', logError);
    }

    return { success: true, message: 'Event successfully created and logged' };
  }
};

export default eventOrchestrator;
