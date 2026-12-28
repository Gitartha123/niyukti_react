import { apiClient } from "./apiClient";
import type { PaginationParams, PaginatedResponse } from "../types/pagination";
import type { ManageAppInputFieldData, UpdateAppInputFieldPayload, ManageQualificationData, ManageDocumentData, ManageReservationCategoryData, ManageRejectionGroundData } from "../types/managedata";

export const getManageAppInputFieldData = async (params?: PaginationParams): Promise<PaginatedResponse<ManageAppInputFieldData>> => {
  return apiClient({
    url: '/master-data/all-fields',
    method: 'GET',
    params,
  });
};

export const getManageAppInputFieldById = async (id: string | number): Promise<ManageAppInputFieldData> => {
  return apiClient({
    url: `/master-data/all-fields/${id}`,
    method: 'GET',
  });
};

export const updateManageAppInputField = async (
  id: string | number, 
  data: UpdateAppInputFieldPayload | Partial<ManageAppInputFieldData>
): Promise<any> => {
  return apiClient({
    url: `/master-data/all-fields/${id}`,
    method: 'PUT',
    data,
  });
};

export interface FieldOptionItem {
  dropdown_id?: number;
  dropdown_text: string;
  dropdown_value: string;
}

export interface FieldOptionsResponse {
  slno: number;
  fieldname: string;
  dropdown_src: string;
  options: FieldOptionItem[];
}

export const getAppInputFieldOptions = async (
  id: string | number
): Promise<FieldOptionsResponse> => {
  return apiClient({
    url: `/master-data/all-fields/${id}/options`,
    method: 'GET',
  });
};

export const saveAppInputFieldOptions = async (
  id: string | number,
  options: Array<{ dropdown_text: string; dropdown_value: string }>,
  syncToDrafts = false
): Promise<any> => {
  return apiClient({
    url: `/master-data/all-fields/${id}/options`,
    method: 'PUT',
    data: { options, syncToDrafts },
  });
};

export const getManageAppInputFieldFilters = async (): Promise<{ fieldTypes: string[] }> => {
  return apiClient({
    url: '/master-data/all-fields/filters',
    method: 'GET',
  });
};

export const getManageQualificationData = async (params?: PaginationParams): Promise<PaginatedResponse<ManageQualificationData>> => {
  return apiClient({
    url: '/master-data/qualifications',
    method: 'GET',
    params,
  });
};

export const getManageDocumentData = async (params?: PaginationParams): Promise<PaginatedResponse<ManageDocumentData>> => {
  const response: any = await apiClient({
    url: '/master-data/documents',
    method: 'GET',
    params,
  });

  return {
    ...response,
    data: response.data.map((item: any) => ({
      slno: item.slno,
      documentName: item.docname,
      documentDisplayName: item.doc_display
    }))
  };
};

export const getManageReservationCategoryData = async (params?: PaginationParams): Promise<PaginatedResponse<ManageReservationCategoryData>> => {
  const response: any = await apiClient({
    url: '/master-data/reservation',
    method: 'GET',
    params,
  });

  return {
    ...response,
    data: response.data.map((item: any) => ({
      slno: item.id,
      category: item.category
    }))
  };
};

export const addRejectionGround = async (data: { ground: string, post_code: string | number, office_id?: string | number }): Promise<any> => {
  return apiClient({
    url: '/master-data/rejection',
    method: 'POST',
    data,
  });
};

export const updateRejectionGround = async (id: string | number, data: { ground: string, post_code: string | number, office_id?: string | number }): Promise<any> => {
  return apiClient({
    url: `/master-data/rejection/${id}`,
    method: 'PUT',
    data,
  });
};

export const getManageRejectionGroundData = async (params?: PaginationParams): Promise<PaginatedResponse<ManageRejectionGroundData>> => {
  const response: any = await apiClient({
    url: '/master-data/rejection',
    method: 'GET',
    params,
  });

  return {
    ...response,
    data: response.data.map((item: any) => ({
      slno: item.g_id,
      postCode: item.post_code?.toString() || "",
      groundId: item.g_id?.toString() || "",
      rejectionGroundAction: item.ground
    }))
  };
};

export const getStates = async (): Promise<any[]> => {
  return apiClient({
    url: '/common/states',
    method: 'GET',
  });
};

export const getDistricts = async (): Promise<any[]> => {
  return apiClient({
    url: '/common/districts',
    method: 'GET',
  });
};

export const generateOfficeCode = async (stateCode: string = "AS"): Promise<{ office_code: string }> => {
  return apiClient({
    url: '/common/generate-office-code',
    method: 'GET',
    params: { state_code: stateCode }
  });
};

export const getPosts = async (officeId?: number): Promise<any[]> => {
  return apiClient({
    url: '/common/posts',
    method: 'GET',
    params: (officeId !== undefined && officeId !== null) ? { office_id: officeId } : undefined,
  });
};

export const addQualification = async (data: { q_name: string, q_displayname: string }): Promise<any> => {
  return apiClient({
    url: '/master-data/qualifications',
    method: 'POST',
    data,
  });
};

export const updateQualification = async (id: string | number, data: { q_name: string, q_displayname: string }): Promise<any> => {
  return apiClient({
    url: `/master-data/qualifications/${id}`,
    method: 'PUT',
    data,
  });
};

export const addDocument = async (data: { docname: string, doc_display: string }): Promise<any> => {
  return apiClient({
    url: '/master-data/documents',
    method: 'POST',
    data,
  });
};

export const updateDocument = async (id: string | number, data: { docname: string, doc_display: string }): Promise<any> => {
  return apiClient({
    url: `/master-data/documents/${id}`,
    method: 'PUT',
    data,
  });
};

export const addReservationCategory = async (data: { category: string; office_id?: number | string }): Promise<any> => {
  return apiClient({
    url: '/master-data/reservation',
    method: 'POST',
    data,
  });
};

export const updateReservationCategory = async (id: string | number, data: { category: string; office_id?: number | string }): Promise<any> => {
  return apiClient({
    url: `/master-data/reservation/${id}`,
    method: 'PUT',
    data,
  });
};

export const getUserLevels = async (officeId?: number, userLevel?: number): Promise<any[]> => {
  return apiClient({
    url: '/common/user-levels',
    method: 'GET',
    params: {
      ...(officeId !== undefined ? { office_id: officeId } : {}),
      ...(userLevel !== undefined ? { user_level: userLevel } : {}),
    }
  });
};
