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
  return apiClient({
    url: "/auth-matrix/urls",
    method: "POST",
    data
  });
};

export const getControllers = async (): Promise<string[]> => {
  const response: any = await apiClient({
    url: "/auth-matrix/urls/controllers",
    method: "GET"
  });
  return response.data || [];
};

export const getMenuItems = async (): Promise<any[]> => {
  const response: any = await apiClient({
    url: "/auth-matrix/urls/menu",
    method: "GET"
  });
  return response;
};
