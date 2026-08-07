import { apiClient } from './apiClient';

export interface DashboardStats {
  totalOffices: number;
  totalRecruitments: number;
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  return apiClient<DashboardStats>({
    url: '/dashboard/stats',
    method: 'GET',
  });
};
