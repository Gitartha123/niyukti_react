import { apiClient } from "./apiClient";
import type { PaginationParams, PaginatedResponse } from "../types/pagination";
import type { ManageAppInputFieldData, ManageQualificationData, ManageDocumentData, ManageReservationCategoryData, ManageRejectionGroundData } from "../types/managedata";

export const getManageAppInputFieldData = async (params?: PaginationParams): Promise<PaginatedResponse<ManageAppInputFieldData>> => {
  return apiClient({
    url: '/master-data/all-fields',
    method: 'GET',
    params,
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
