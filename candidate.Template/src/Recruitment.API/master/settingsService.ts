import apiClient from '../apiClient';
import { ApiResponse } from './candidateTypes';

export interface SettingsData {
  settingsId: number;
  organizationName: string;
  industry: string;
  primaryContactEmail: string;
  defaultCurrency: string;
  defaultTimezone: string;
  dateFormat: string;
  enableTalentPool: boolean;
  requireApprovalForJobPosting: boolean;
  autoRejectBelowScore: boolean;
  enableOfferLetterGeneration: boolean;
  enableOnboardingChecklist: boolean;
  companyTagline: string;
  primaryBrandColor: string;
  aboutUs: string;
}

export interface SystemSettingsData {
  settingsId: number;
  newApplicationReceived: boolean;
  interviewScheduled: boolean;
  offerStatusChanged: boolean;
  candidateStageMoved: boolean;
  jobPostingExpiringSoon: boolean;
  weeklyHiringSummary: boolean;
  applicationReceivedConfirmation: boolean;
  interviewInvitation: boolean;
  rejectionNotification: boolean;
  offerLetterDelivery: boolean;
  browserNotifications: boolean;
  mobilePush: boolean;
  inAppNotifications: boolean;
}

const settingsService = {
  getSettings: async (): Promise<ApiResponse<SettingsData[]>> => {
    const response = await apiClient.get<ApiResponse<SettingsData[]>>('Settings/GetSettings');
    return response.data;
  },

  saveSettings: async (data: Partial<SettingsData>): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('Settings/AddEditSettings', data);
    return response.data;
  },

  getSystemSettings: async (): Promise<ApiResponse<SystemSettingsData[]>> => {
    const response = await apiClient.get<ApiResponse<SystemSettingsData[]>>('SystemSettings/GetAllSettings');
    return response.data;
  },

  saveSystemSettings: async (data: Partial<SystemSettingsData>): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('SystemSettings/AddEditSystemSettings', data);
    return response.data;
  },

  getLookupsByCategory: async (category: string): Promise<ApiResponse<{ id: string, name: string }[]>> => {
    const response = await apiClient.get<ApiResponse<{ id: string, name: string }[]>>(`Settings/GetLookupsByCategory?category=${category}`);
    return response.data;
  },
};

export default settingsService;
