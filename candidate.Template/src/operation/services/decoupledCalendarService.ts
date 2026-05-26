import calendarService from '@/Recruitment.API/master/calendarService';

export const decoupledCalendarService = {
  getLookups: async (type: string) => {
    return calendarService.getLookups(type);
  },

  saveEvent: async (type: string, data: any) => {
    return calendarService.saveAddEdit(type, data);
  }
};

export default decoupledCalendarService;
