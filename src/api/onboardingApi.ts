import type { OnboardingData, ViewOnboardedData } from "../types/onboarding";

import { apiClient } from "./apiClient";

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
}

export const getOnboardingData = async (params?: PaginationParams): Promise<PaginatedResponse<OnboardingData>> => {
  return apiClient({
    url: '/onboarding/recruiter-details',
    method: 'GET',
    params,
  });
};

export const getViewOnboardedData = async (params?: PaginationParams): Promise<PaginatedResponse<ViewOnboardedData>> => {
  return apiClient({
    url: '/onboarding/office-list',
    method: 'GET',
    params,
  });
};
