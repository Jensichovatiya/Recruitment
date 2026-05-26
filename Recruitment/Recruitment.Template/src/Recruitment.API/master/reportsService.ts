import apiClient from '../apiClient';
import { ApiResponse } from './candidateTypes';

export interface ReportsStatsData {
  timeToHire: number;
  offerAcceptRate: number;
  costPerHire: number;
  totalApplications: number;
  totalHires: number;
  openPositions: number;
}

export interface HiringFunnelData {
  stage: string;
  count: number;
}

export interface SourceMetricData {
  source: string;
  count: number;
}

export interface DepartmentMetricData {
  department: string;
  openings: number;
  filled: number;
  avgDaysToFill: number;
  pipelineSize: number;
}

export interface TrendData {
  month: string;
  value: number;
}

export interface ReportsResponseData {
  stats: ReportsStatsData;
  funnel: { hiringFunnel: HiringFunnelData[] };
  metrics: { sourceMetrics: SourceMetricData[], departmentMetrics: DepartmentMetricData[] };
  timeToHireTrend: TrendData[];
  costPerHireTrend: TrendData[];
}

const reportsService = {
  getReportsData: async (): Promise<ApiResponse<ReportsResponseData>> => {
    const response = await apiClient.get<ApiResponse<ReportsResponseData>>('Reports/GetReportsData');
    return response.data;
  },
};

export default reportsService;
