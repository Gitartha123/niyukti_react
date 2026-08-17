import { apiClient } from "./apiClient";
import type { ManageUrlsData } from "../types/authorizationMatrix";
import type { PaginationParams, PaginatedResponse } from "../types/pagination";

// We assume the backend returns { data: ManageUrlsData[], meta: {...} } based on pagination util
export const getManageUrlsData = async (params: PaginationParams = { page: 1, limit: 10 }): Promise<PaginatedResponse<ManageUrlsData>> => {
  const response: any = await apiClient({
    url: "/auth-matrix/urls",
    method: "GET",
    params
  });
  return { data: response.data, meta: response.meta };
};

export const addManageUrl = async (data: Partial<ManageUrlsData>): Promise<any> => {
  // We're mimicking an API call to create a new URL mapping
  // Since you will handle the backend later, this will currently post to a non-existent or soon-to-be-existent endpoint
  return apiClient({
    url: "/auth-matrix/urls",
    method: "POST",
    data
  });
};

export const getMenuItems = async (): Promise<any[]> => {
  const response: any = await apiClient({
    url: "/auth-matrix/urls/menu",
    method: "GET"
  });
  return response;
};
