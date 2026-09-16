import type { OnboardingData, ViewOnboardedData } from "../types/onboarding";

import { apiClient } from "./apiClient";

import type { PaginationParams, PaginatedResponse } from "../types/pagination";

export const getOnboardingData = async (params?: PaginationParams): Promise<PaginatedResponse<OnboardingData>> => {
  return apiClient({
    url: '/onboarding/recruiter-details',
    method: 'GET',
    params,
  });
};

export const getOnboardingFilters = async (): Promise<{ parentDepartments: string[], positions: string[], designations: string[] }> => {
  return apiClient({
    url: '/onboarding/recruiter-details/filters',
    method: 'GET',
  });
};

export const getViewOnboardedData = async (params?: PaginationParams): Promise<PaginatedResponse<ViewOnboardedData>> => {
  return apiClient({
    url: '/onboarding/office-list',
    method: 'GET',
    params,
  });
};

export const getViewOnboardedFilters = async (): Promise<{ districts: string[], status: string[] }> => {
  return apiClient({
    url: '/onboarding/office-list/filters',
    method: 'GET',
  });
};

export const addOffice = async (data: any): Promise<any> => {
  return apiClient({
    url: '/onboarding/office',
    method: 'POST',
    data,
  });
};

export const resetOnboardedPassword = async (officeId: number): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: '/onboarding/office/reset-password',
    method: 'POST',
    data: { officeId },
  });
};
