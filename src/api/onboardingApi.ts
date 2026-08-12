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

export const getViewOnboardedData = async (params?: PaginationParams): Promise<PaginatedResponse<ViewOnboardedData>> => {
  return apiClient({
    url: '/onboarding/office-list',
    method: 'GET',
    params,
  });
};
