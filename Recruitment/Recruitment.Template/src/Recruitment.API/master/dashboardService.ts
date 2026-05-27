import apiClient from '../apiClient';
import { ApiResponse, DashboardResponse } from './dashboardTypes';

const dashboardService = {
  // Get all dashboard metrics and data
  getDashboardData: async (): Promise<ApiResponse<DashboardResponse>> => {
    const response = await apiClient.get<ApiResponse<DashboardResponse>>('Dashboard/GetDashboardOverview');
    return response.data;
  }
};

export default dashboardService;
