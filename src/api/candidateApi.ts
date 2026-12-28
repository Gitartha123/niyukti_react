import { apiClient, axiosInstance } from "./apiClient";
import type { ApplicationPreviewData, PreviewPost } from "./recruitmentApi";

const tokenKey = (rid: string) => `niyukti_cand_token_${rid}`;

export const saveCandidateToken = (rid: string, token: string) => {
  try {
    sessionStorage.setItem(tokenKey(rid), token);
  } catch { /* ignore */ }
};

export const getCandidateToken = (rid: string): string | null => {
  try {
    return sessionStorage.getItem(tokenKey(rid));
  } catch {
    return null;
  }
};

export const clearCandidateToken = (rid: string) => {
  try {
    sessionStorage.removeItem(tokenKey(rid));
  } catch { /* ignore */ }
};

const authHeaders = (token?: string | null): Record<string, string> =>
  token ? { "x-candidate-token": token } : {};

export interface CandidatePostsResponse {
  success: boolean;
  data: {
    office_name: string;
    recruitment: {
      rec_id: number;
      rid: string;
      rec_number: string;
      rec_details: string;
      start_date: string | null;
      end_date: string | null;
    };
    posts: PreviewPost[];
  };
}

export interface CandidateInstructionsResponse {
  success: boolean;
  data: {
    recruitment: any;
    post: PreviewPost | null;
    instruction_html: string;
    documents: Array<{ doc_display: string }>;
    age_categories: Array<{ category: string; age_min: number; age_max: number; fee: number }>;
  };
}

export const getCandidatePostsApi = async (rid: string): Promise<CandidatePostsResponse> =>
  apiClient({ url: `/public/candidate/${encodeURIComponent(rid)}/posts`, method: "GET" });

export const getCandidateInstructionsApi = async (
  rid: string,
  postCode: number
): Promise<CandidateInstructionsResponse> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/instructions`,
    method: "GET",
    params: { post_code: postCode },
  });

export const getCandidateFormSchemaApi = async (
  rid: string,
  postCode: number
): Promise<{ success: boolean; data: ApplicationPreviewData }> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/form-schema`,
    method: "GET",
    params: { post_code: postCode },
  });

export const saveCandidateBasicInfoApi = async (
  rid: string,
  payload: {
    post_code: number;
    fields: Record<string, any>;
    mobile_confirm?: string;
    email_confirm?: string;
  },
  token?: string | null
): Promise<{
  success: boolean;
  message: string;
  data: {
    reg_no: number;
    post_code: number;
    candidate_token: string;
    experience_step: boolean;
    experience_mandetory: boolean;
  };
}> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/basic-info`,
    method: "POST",
    data: payload,
    headers: authHeaders(token),
  });

export const getCandidateApplicationApi = async (
  rid: string,
  token: string
): Promise<{ success: boolean; data: any }> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/application`,
    method: "GET",
    headers: authHeaders(token),
  });

export const saveCandidateQualificationsApi = async (
  rid: string,
  token: string,
  qualifications: Array<Record<string, any>>
): Promise<{ success: boolean; message: string }> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/qualifications`,
    method: "POST",
    data: { qualifications },
    headers: authHeaders(token),
  });

export const saveCandidateExperienceApi = async (
  rid: string,
  token: string,
  payload: { sl_no?: number; duration: number | string; institution: string; nature_of_work: string }
): Promise<{ success: boolean; message: string }> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/experience`,
    method: "POST",
    data: payload,
    headers: authHeaders(token),
  });

export const deleteCandidateExperienceApi = async (
  rid: string,
  token: string,
  slNo: number
): Promise<{ success: boolean; message: string }> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/experience/${slNo}`,
    method: "DELETE",
    headers: authHeaders(token),
  });

export const uploadCandidateDocumentApi = async (
  rid: string,
  token: string,
  payload: { field_name: string; file_name: string; file_data: string }
): Promise<{ success: boolean; message: string; data: { field_name: string; file_path: string } }> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/documents`,
    method: "POST",
    data: payload,
    headers: authHeaders(token),
  });

export const getCandidateDocumentBlobApi = async (
  rid: string,
  token: string,
  fieldName: string
): Promise<Blob> => {
  const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
  const res = await axiosInstance.get(
    `/public/candidate/${encodeURIComponent(rid)}/document-file`,
    {
      baseURL,
      params: { field_name: fieldName },
      headers: authHeaders(token),
      responseType: "blob",
    }
  );
  return res.data;
};

export const submitCandidateApplicationApi = async (
  rid: string,
  token: string
): Promise<{ success: boolean; message: string; data: { reg_no: number; fee_amount: number } }> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/submit`,
    method: "POST",
    headers: authHeaders(token),
  });

export const lookupCandidateApi = async (
  rid: string,
  payload: { reg_no: string; dob: string; mobile: string; purpose: "resume" | "print" | "admit" }
): Promise<{
  success: boolean;
  data: {
    candidate_token: string;
    reg_no: number;
    post_code: number;
    name: string;
    application_completed: boolean;
  };
}> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/lookup`,
    method: "POST",
    data: payload,
  });

export const getCandidateAcknowledgementApi = async (
  rid: string,
  token: string
): Promise<{ success: boolean; data: any }> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/acknowledgement`,
    method: "GET",
    headers: authHeaders(token),
  });

export const getCandidateAdmitCardApi = async (
  rid: string,
  token: string
): Promise<{ success: boolean; data: any }> =>
  apiClient({
    url: `/public/candidate/${encodeURIComponent(rid)}/admit`,
    method: "GET",
    headers: authHeaders(token),
  });
