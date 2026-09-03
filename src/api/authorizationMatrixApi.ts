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

export const getOffliceMenus = async (): Promise<any[]> => {
  const response: any = await apiClient({
    url: `/auth-matrix/urls/offlice-menu`,
    method: "GET"
  });
  return response;
};

export const getSubMenus = async (mainMenu: string, userLevelId: number): Promise<any[]> => {
  const response: any = await apiClient({
    url: `/auth-matrix/urls/offlice-menu/sub-menus`,
    method: "GET",
    params: { main_menu: mainMenu, userlevel_id: userLevelId }
  });
  return response;
};

export const updateUserLevelMapping = async (userLevelId: number, menuUpdates: { menu_id: number; active: number }[]): Promise<any> => {
  const response: any = await apiClient({
    url: `/auth-matrix/urls/offlice-menu/mapping`,
    method: "POST",
    data: { userlevel_id: userLevelId, menu_updates: menuUpdates }
  });
  return response;
};

// ========================================
// NEW DYNAMIC RBAC API
// ========================================

export const getAuthMenus = async (params?: PaginationParams): Promise<any> => {
  const response: any = await apiClient({ url: "/auth-matrix/urls/menus", method: "GET", params });
  if (params?.page) return { data: response.data, meta: response.meta };
  return response;
};

export const createAuthMenu = async (data: any): Promise<any> => {
  return apiClient({ url: "/auth-matrix/urls/menus", method: "POST", data });
};

export const updateAuthMenu = async (id: number, data: any): Promise<any> => {
  return apiClient({ url: `/auth-matrix/urls/menus/${id}`, method: "PUT", data });
};

export const deleteAuthMenu = async (id: number): Promise<any> => {
  return apiClient({ url: `/auth-matrix/urls/menus/${id}`, method: "DELETE" });
};

export const getAuthMenuItems = async (menuId?: number, params?: PaginationParams): Promise<any> => {
  const url = menuId ? `/auth-matrix/urls/menu-items/${menuId}` : "/auth-matrix/urls/menu-items";
  const response: any = await apiClient({ url, method: "GET", params });
  if (params?.page) return { data: response.data, meta: response.meta };
  return response;
};

export const createAuthMenuItem = async (data: any): Promise<any> => {
  return apiClient({ url: "/auth-matrix/urls/menu-items", method: "POST", data });
};

export const updateAuthMenuItem = async (id: number, data: any): Promise<any> => {
  return apiClient({ url: `/auth-matrix/urls/menu-items/${id}`, method: "PUT", data });
};

export const deleteAuthMenuItem = async (id: number): Promise<any> => {
  return apiClient({ url: `/auth-matrix/urls/menu-items/${id}`, method: "DELETE" });
};



export const getMyMenu = async (): Promise<any[]> => {
  return apiClient({ url: "/auth-matrix/urls/my-menu", method: "GET" });
};

// ========================================
// AUTH ROUTE API (Standalone Routes)
// ========================================

export const getAuthRoutes = async (params?: PaginationParams): Promise<any> => {
  const response: any = await apiClient({ url: "/auth-matrix/urls/routes", method: "GET", params });
  if (params?.page) return { data: response.data, meta: response.meta };
  return response;
};

export const createAuthRoute = async (data: any): Promise<any> => {
  return apiClient({ url: "/auth-matrix/urls/routes", method: "POST", data });
};

export const updateAuthRoute = async (id: number, data: any): Promise<any> => {
  return apiClient({ url: `/auth-matrix/urls/routes/${id}`, method: "PUT", data });
};

export const deleteAuthRoute = async (id: number): Promise<any> => {
  return apiClient({ url: `/auth-matrix/urls/routes/${id}`, method: "DELETE" });
};

export const getAuthRoutePermissions = async (userlevelId: number, params?: PaginationParams): Promise<any> => {
  const response: any = await apiClient({ url: `/auth-matrix/urls/route-permissions/${userlevelId}`, method: "GET", params });
  if (params?.page) return { data: response.data, meta: response.meta };
  return response;
};

export const setAuthRoutePermissions = async (userlevel_id: number, permissions: any[]): Promise<any> => {
  return apiClient({ url: "/auth-matrix/urls/route-permissions", method: "POST", data: { userlevel_id, permissions } });
};
