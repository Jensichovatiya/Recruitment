import apiClient from '../apiClient';
import { ApiResponse } from './candidateTypes';

export interface CalendarEvent {
  id: string;
  title: string;
  startDateTime: string;
  endDateTime: string | null;
  categoryType: string;
  colorCode: string;
  description: string | null;
  meetingLink: string | null;
  location: string | null;
  allDay: boolean;
  candidateId?: number | null;
  jobId?: number | null;
}

export interface EventCategory {
  categoryId: string;
  categoryName: string;
  color: string;
}

export interface SaveEventRequest {
  category: string;
  title: string;
  startDateTime: string;
  endDateTime: string;
  description: string | null;
  allDay: boolean;
  candidateId?: number | null;
  jobId?: number | null;
}

const calendarService = {
  getEvents: async (params: {
    startDate: string;
    endDate: string;
    categories?: string;
  }): Promise<ApiResponse<CalendarEvent[]>> => {
    const response = await apiClient.get<ApiResponse<CalendarEvent[]>>('Calendar/events', { params });
    return response.data;
  },

  getCategories: async (): Promise<ApiResponse<EventCategory[]>> => {
    const response = await apiClient.get<ApiResponse<EventCategory[]>>('Calendar/categories');
    return response.data;
  },

  saveEvent: async (data: SaveEventRequest): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>('Calendar/save', data);
    return response.data;
  },

  updateEvent: async (id: string, data: SaveEventRequest): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.put<ApiResponse<boolean>>(`Calendar/update/${id}`, data);
    return response.data;
  },

  // NEW: Get lookups for specific event types
  getLookups: async (type: string): Promise<ApiResponse<any>> => {
    const urlMap: Record<string, string> = {
      appointment: 'Appointment/appointment-lookups',
      deadline: 'Deadline/deadline-lookups',
      interview: 'Interview/interview-lookups',
      meeting: 'Meeting/meeting-lookups',
      onboarding: 'Onboarding/onboarding-lookups',
      todo: 'Todo/GetTodoLookups'
    };
    const url = urlMap[type.toLowerCase()];
    if (!url) return { success: false, message: 'Invalid type', data: null, statusCode: 400, errors: null, correlationId: null, timestamp: '', totalRecords: 0 };
    const response = await apiClient.get<ApiResponse<any>>(url);
    return response.data;
  },

  // NEW: Save/Edit specific event types
  saveAddEdit: async (type: string, data: any): Promise<ApiResponse<boolean>> => {
    const urlMap: Record<string, string> = {
      appointment: 'Appointment/AddEditAppointment',
      deadline: 'Deadline/AddEditDeadline',
      interview: 'Interview/AddEditInterview',
      meeting: 'Meeting/AddEditMeeting',
      onboarding: 'Onboarding/AddEditOnboarding',
      todo: 'Todo/AddEditTodo'
    };
    const url = urlMap[type.toLowerCase()];
    if (!url) return { success: false, message: 'Invalid type', data: false, statusCode: 400, errors: null, correlationId: null, timestamp: '', totalRecords: 0 };
    const response = await apiClient.post<ApiResponse<boolean>>(url, data);
    return response.data;
  },

  // NEW: Get details for specific event types
  getEventDetails: async (type: string, id: string | number): Promise<ApiResponse<any>> => {
    const urlMap: Record<string, string> = {
      appointment: `Appointment/GetAppointmentById/${id}`,
      deadline: `Deadline/GetDeadlineById/${id}`,
      interview: `Interview/GetInterviewById/${id}`,
      meeting: `Meeting/GetMeetingById/${id}`,
      onboarding: `Onboarding/GetOnboardingById/${id}`,
      todo: `Todo/GetTodoById/${id}`
    };
    const url = urlMap[type.toLowerCase()];
    if (!url) return { success: false, message: 'Invalid type', data: null, statusCode: 400, errors: null, correlationId: null, timestamp: '', totalRecords: 0 };
    const response = await apiClient.get<ApiResponse<any>>(url);
    return response.data;
  }
};

export default calendarService;
