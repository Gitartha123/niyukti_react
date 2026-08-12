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
