import apiClient from '../apiClient';
import { ApiResponse } from './candidateTypes';

export interface InboxCounters {
  unread: number;
  applications: number;
  interviews: number;
  meetings: number;
}

export interface InboxActivity {
  uniqueKey: string;
  id: number;
  category: string;
  message: string;
  time: string;
  userName: string;
  badgeType: string;
  isRead: boolean;
  isStarred: boolean;
  isReminder: boolean;
  candidateId?: number;
  applicationId?: number;
  candidateName?: string;
  startTime?: string;
  endTime?: string;
}

export interface InboxResponse {
  counters: InboxCounters;
  activities: InboxActivity[];
}

export interface MarkAllReadRequest {
  categoryFilter?: string;
  userActionBy?: string;
}

const inboxService = {
  getInbox: async (params?: {
    categoryFilter?: string;
    startDate?: string;
    endDate?: string;
    search?: string;
  }): Promise<ApiResponse<InboxResponse>> => {
    const response = await apiClient.get<ApiResponse<InboxResponse>>('Inbox/all', { params });
    return response.data;
  },

  markAllAsRead: async (data: MarkAllReadRequest): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>('Inbox/mark-all-read', data);
    return response.data;
  }
};

export default inboxService;
