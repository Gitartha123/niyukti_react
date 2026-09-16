import type { AuditTrailData, ManageUserLevelData, ManageDepartmentUserData } from "../types/userManagement";
import type { PaginationParams, PaginatedResponse } from "../types/pagination";
import { apiClient } from "./apiClient";
import forge from "node-forge";

const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAyywF4w/asHGpbhR9q6Zp
cS6w0mkfBuEffZ5tYub202WNmhUZGviHjCuBjxNcxM16NSN6IlKxIXOrjPLRewnA
gwLyLZu4ff5HPp7+e5U7KYOddxXrvhNiZ+8PzoV/DqtcssBDhB585G5H5Rg6M8v3
ptmZNGOoI9lH9QJpDyr6LhOcZsgl0N+7EFlj6FoOTXjlDwaDsqUUVQvaBMAx+Sgp
NuseEHaGnhmdk3Cbp7poUt4fjqxa7Gl0CXLGhDZPcbWmEkAGYQtcpdJSnOOjINmH
kg3nl2vZ+G9yhDUNXK7mMNBOzgS74bzZ1GjQJ7XOHwybDb6X2MZ6sq6phGUNhyL7
twIDAQAB
-----END PUBLIC KEY-----`;

export const login = async (username: string, password: string): Promise<any> => {
    const publicKey = forge.pki.publicKeyFromPem(PUBLIC_KEY);
    const encryptedBytes = publicKey.encrypt(password, 'RSA-OAEP');
    const encryptedPassword = forge.util.encode64(encryptedBytes);
    
    if (!encryptedPassword) {
        throw new Error("Password encryption failed");
    }

    return apiClient({
        url: '/auth/login',
        method: 'POST',
        data: { username, encryptedPassword },
    });
};

export const logoutUser = async (): Promise<any> => {
    return apiClient({
        url: '/auth/logout',
        method: 'POST',
        data: {}
    });
};

export const getAuditTrailData = async (params: PaginationParams = { page: 1, limit: 10 }): Promise<PaginatedResponse<AuditTrailData>> => {
  const { page, limit } = params;
  const result: any = await apiClient({
      url: `/users/audit-trail`,
      method: 'GET',
      params
  });
  
  const data = result.data.map((item: any, index: number) => ({
      slno: (page - 1) * limit + index + 1,
      dateTime: new Date(item.datetime).toLocaleString(),
      user: item.user?.username || item.user?.name || 'Unknown',
      ipAddress: item.ip_address,
      visitPage: item.visited_page,
      visitStatus: item.visit_status
  }));

  return { data, meta: result.meta };
};

export const getAuditLogFilters = async (): Promise<{ visitStatuses: string[], users: string[] }> => {
    const result: any = await apiClient({
        url: `/users/audit-trail/filters`,
        method: 'GET'
    });
    return result;
};

export const getManageUserLevelFilters = async (): Promise<{ levelNames: string[] }> => {
    const result: any = await apiClient({
        url: `/users/levels/filters`,
        method: 'GET'
    });
    return result;
};

export const getManageUserLevelData = async (params: PaginationParams = { page: 1, limit: 10 }): Promise<PaginatedResponse<ManageUserLevelData>> => {
  const { page, limit } = params;
  const result: any = await apiClient({
      url: `/users/levels`,
      method: 'GET',
      params
  });

  const data = result.data.map((item: any, index: number) => ({
      slno: (page - 1) * limit + index + 1,
      levelId: item.level_id,
      levelName: item.level_name
  }));

  return { data, meta: result.meta };
};

export const getManageDepartmentUserFilters = async (): Promise<{ designations: string[], officeCodes: string[], activeStatuses: string[], userLevels: string[] }> => {
    const result: any = await apiClient({
        url: `/users/department/filters`,
        method: 'GET'
    });
    return result;
};

export const getManageDepartmentUserData = async (params: PaginationParams = { page: 1, limit: 10 }): Promise<PaginatedResponse<ManageDepartmentUserData>> => {
  const { page, limit } = params;
  const result: any = await apiClient({
      url: `/users/department`,
      method: 'GET',
      params
  });

  const data = result.data.map((item: any, index: number) => ({
      slno: (page - 1) * limit + index + 1,
      userId: item.user_id,
      userName: item.username,
      name: item.name,
      designation: item.designation || 'N/A',
      officeName: item.office_code || item.office_id || 'N/A',
      mobileNo: item.mobile || 'N/A',
      activeStatus: item.active ? "Active" : "Inactive",
      userLevel: item.levelDetails?.level_name || 'Unknown',
      email: item.email || ''
  }));

  return { data, meta: result.meta };
};

export const addDepartmentUser = async (data: any): Promise<any> => {
  return apiClient({
    url: '/users/department',
    method: 'POST',
    data,
  });
};

export const generateUserName = async (officeId: number): Promise<{ username: string }> => {
    return apiClient({
        url: `/common/generate-username/${officeId}`,
        method: 'GET'
    });
};

export const addUserLevel = async (data: { level_name: string }): Promise<any> => {
  return apiClient({
    url: '/users/levels',
    method: 'POST',
    data,
  });
};

export const getOffices = async (officeId?: number): Promise<any[]> => {
    return apiClient({
        url: '/common/offices',
        method: 'GET',
        params: officeId !== undefined ? { office_id: officeId } : undefined
    });
};
export const getUserLevels = async (officeId?: number, userLevel?: number): Promise<any[]> => {
    return apiClient({
        url: '/common/user-levels',
        method: 'GET',
        params: {
            office_id: officeId !== undefined ? officeId : undefined,
            user_level: userLevel !== undefined ? userLevel : undefined
        }
    });
};

export const toggleUserStatus = async (userId: number): Promise<{ message: string, active: boolean }> => {
    return apiClient({
        url: `/users/department/${userId}/toggle-status`,
        method: 'PATCH',
    });
};

export const updateUserLevel = async (id: number, data: { level_name: string }): Promise<any> => {
  return apiClient({
    url: `/users/levels/${id}`,
    method: 'PUT',
    data,
  });
};

export const updateDepartmentUser = async (id: number, data: any): Promise<any> => {
  return apiClient({
    url: `/users/department/${id}`,
    method: 'PUT',
    data,
  });
};

export const getDepartmentUserById = async (id: number | string): Promise<any> => {
  return apiClient({
    url: `/users/department/${id}`,
    method: 'GET',
  });
};

