import type {
  PublicRecruitmentFilters,
  PublicRecruitmentMeta,
  PublicRecruitmentQuery,
  Recruitment,
} from "../types/recruitment";
import { apiClient, axiosInstance } from "./apiClient";

export interface PostDetailDto {
  post_code?: number | string;
  post_name: string;
  total_vacancy: number | string;
  pay_band: string;
}

export interface SaveStep1DraftPayload {
  office_id?: number;
  rec_id?: number;
  rec_number: string;
  rec_date: string;
  rec_details: string;
  public_url_userdefined?: string;
  start_date?: string;
  end_date?: string;
  postDetails: PostDetailDto[];
}

export interface SaveStep1DraftResponse {
  success: boolean;
  rec_id: number;
  rid: string;
  public_url_generated: string;
  current_step?: number;
  postDetails: PostDetailDto[];
  message?: string;
}

export const saveStep1DraftApi = async (payload: SaveStep1DraftPayload): Promise<SaveStep1DraftResponse> => {
  return apiClient<SaveStep1DraftResponse>({
    url: "/recruitment/step1",
    method: "POST",
    data: payload,
  });
};

export const getRecruitmentDraftApi = async (recId: number): Promise<any> => {
  return apiClient({
    url: `/recruitment/draft/${recId}`,
    method: "GET",
  });
};

export interface OfficeRecruitmentItem {
  rec_id: number;
  office_id: number;
  slno: number;
  rec_number: string;
  rec_date: string;
  rec_details: string;
  rid: string;
  public_url_generated: string;
  public_url_userdefined: string | null;
  url: string;
  start_date: string | null;
  end_date: string | null;
  current_step?: number;
  published: number;
  status: "Ongoing" | "Application Not Complete";
  post_names: string;
  post_count: number;
}

export interface GetOfficeRecruitmentsResponse {
  data: OfficeRecruitmentItem[];
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
}

export const getOfficeRecruitmentsApi = async (params?: any): Promise<GetOfficeRecruitmentsResponse> => {
  return apiClient<GetOfficeRecruitmentsResponse>({
    url: "/recruitment/list",
    method: "GET",
    params,
  });
};

export interface CheckUniquenessPayload {
  rec_number?: string;
  public_url_userdefined?: string;
  current_rec_id?: number;
}

export interface CheckUniquenessResponse {
  isUnique: boolean;
  field?: "rec_number" | "public_url_userdefined";
  message?: string;
}

export const checkUniquenessApi = async (payload: CheckUniquenessPayload): Promise<CheckUniquenessResponse> => {
  return apiClient<CheckUniquenessResponse>({
    url: "/recruitment/check-unique",
    method: "POST",
    data: payload,
  });
};

export interface SectionItem {
  sec_id: number;
  office_id: number;
  rec_id: number;
  sec_poition: number;
  sec_active: boolean;
  sec_name: string;
  sec_label: string;
  sec_icon?: string;
  copy_checkbox?: boolean;
}

export interface GetSectionsResponse {
  success: boolean;
  data: SectionItem[];
}

export const getSectionsApi = async (recId: number, postCode?: number): Promise<GetSectionsResponse> => {
  return apiClient<GetSectionsResponse>({
    url: "/recruitment/sections",
    method: "GET",
    params: { rec_id: recId, post_code: postCode },
  });
};

export interface ReorderSectionsPayload {
  rec_id: number;
  post_code?: number;
  sections: {
    sec_id: number;
    sec_poition: number;
    sec_active?: boolean | number;
  }[];
}

export const reorderSectionsApi = async (payload: ReorderSectionsPayload): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: "/recruitment/sections/reorder",
    method: "PUT",
    data: payload,
  });
};

export interface PostFieldItem {
  office_id: number;
  postcode: number;
  sec_id: number;
  fieldname: string;
  fieldlabel: string;
  field_placeholder: string;
  enabled: boolean;
  mendatory: boolean;
  field_order: number;
  input_type?: string;
  dropdown_src?: string;
}

export interface PostFieldOptionItem {
  dropdown_id?: number;
  dropdown_text: string;
  dropdown_value: string;
}

export interface PostFieldOptionsData {
  fieldname: string;
  fieldlabel: string;
  input_type: string;
  mode: "single" | "pair";
  sourceKind: "exam_language" | "exam_center" | "rcategory" | "custom";
  readOnly: boolean;
  isDefault: boolean;
  maxLength: number;
  itemLabel: string;
  options: PostFieldOptionItem[];
}

export const getPostFieldOptionsApi = async (
  postCode: number,
  fieldname: string,
  useDefaults = false
): Promise<{ success: boolean; data: PostFieldOptionsData }> => {
  return apiClient({
    url: "/recruitment/post-field-options",
    method: "GET",
    params: {
      post_code: postCode,
      fieldname,
      ...(useDefaults ? { use_defaults: 1 } : {}),
    },
  });
};

export const savePostFieldOptionsApi = async (payload: {
  post_code: number;
  fieldname: string;
  options: Array<{ dropdown_text: string; dropdown_value?: string }>;
  resetToDefault?: boolean;
}): Promise<{ success: boolean; message: string; count: number }> => {
  return apiClient({
    url: "/recruitment/post-field-options",
    method: "PUT",
    data: payload,
  });
};

export interface GetPostFieldsResponse {
  success: boolean;
  data: PostFieldItem[];
}

export const getPostFieldsApi = async (postCode: number, secId: number): Promise<GetPostFieldsResponse> => {
  return apiClient<GetPostFieldsResponse>({
    url: "/recruitment/post-fields",
    method: "GET",
    params: { post_code: postCode, sec_id: secId },
  });
};

export interface UpdatePostFieldsPayload {
  post_code: number;
  sec_id: number;
  fields: {
    fieldname: string;
    fieldlabel?: string;
    field_placeholder?: string;
    enabled?: boolean | number;
    mendatory?: boolean | number;
    field_order?: number;
  }[];
}

export const updatePostFieldsApi = async (payload: UpdatePostFieldsPayload): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: "/recruitment/post-fields",
    method: "PUT",
    data: payload,
  });
};

export const getConfiguredPostsApi = async (recId: number): Promise<{ configuredPostCodes: number[] }> => {
  return apiClient<{ configuredPostCodes: number[] }>({
    url: "/recruitment/configured-posts",
    method: "GET",
    params: { rec_id: recId },
  });
};

export interface Step2MappedFieldItem {
  fieldname: string;
  fieldlabel: string;
  sec_id?: number;
  enabled?: boolean;
}

export const getStep2MappedFieldsApi = async (postCode: number): Promise<{ success: boolean; data: Step2MappedFieldItem[] }> => {
  return apiClient<{ success: boolean; data: Step2MappedFieldItem[] }>({
    url: "/recruitment/step2-mapped-fields",
    method: "GET",
    params: { post_code: postCode },
  });
};

export const finalizeStep2Api = async (recId: number): Promise<{ success: boolean; message: string }> => {
  return apiClient<{ success: boolean; message: string }>({
    url: "/recruitment/step2/finalize",
    method: "POST",
    data: { rec_id: recId },
  });
};

// ======================== STEP 3: EDUCATIONAL QUALIFICATIONS ========================

export interface PostQualificationItem {
  q_name: string;
  q_displayname: string;
  post_code: number;
  slno: number;
  qn: string | null;
  enabled: boolean;
  mendatory: boolean;
}

export interface GetPostQualificationsResponse {
  success: boolean;
  data: PostQualificationItem[];
}

export const getPostQualificationsApi = async (postCode: number): Promise<GetPostQualificationsResponse> => {
  return apiClient<GetPostQualificationsResponse>({
    url: "/recruitment/post-qualifications",
    method: "GET",
    params: { post_code: postCode },
  });
};

export interface UpdatePostQualificationsPayload {
  rec_id?: number;
  post_code: number;
  qualifications: {
    q_name: string;
    enabled?: boolean | number;
    mendatory?: boolean | number;
    slno?: number;
  }[];
}

export const updatePostQualificationsApi = async (payload: UpdatePostQualificationsPayload): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: "/recruitment/post-qualifications",
    method: "POST",
    data: payload,
  });
};

export const getConfiguredPostsStep3Api = async (recId: number): Promise<{ configuredPostCodes: number[] }> => {
  return apiClient<{ configuredPostCodes: number[] }>({
    url: "/recruitment/configured-posts-step3",
    method: "GET",
    params: { rec_id: recId },
  });
};

export const finalizeStep3Api = async (recId: number): Promise<{ success: boolean; message: string }> => {
  return apiClient<{ success: boolean; message: string }>({
    url: "/recruitment/step3/finalize",
    method: "POST",
    data: { rec_id: recId },
  });
};

// ======================== STEP 4: DOCUMENT UPLOADS ========================

export interface PostDocItem {
  slno: number;
  docname: string;
  doc_display: string;
  post_code: number;
  dn: string | null;
  enabled: boolean;
  mendatory: boolean;
  tab_dependancy: string;
  field_dependancy: string;
  doc_size: number;
}

export interface GetPostDocsResponse {
  success: boolean;
  data: PostDocItem[];
}

export const getPostDocsApi = async (postCode: number): Promise<GetPostDocsResponse> => {
  return apiClient<GetPostDocsResponse>({
    url: "/recruitment/post-docs",
    method: "GET",
    params: { post_code: postCode },
  });
};

export interface UpdatePostDocsPayload {
  rec_id?: number;
  post_code: number;
  documents: {
    docname: string;
    doc_display?: string;
    enabled?: boolean | number;
    mendatory?: boolean | number;
    slno?: number;
    tab_dependancy?: string;
    field_dependancy?: string;
    doc_size?: number | string;
  }[];
}

export const updatePostDocsApi = async (payload: UpdatePostDocsPayload): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: "/recruitment/post-docs",
    method: "POST",
    data: payload,
  });
};

export const getConfiguredPostsStep4Api = async (recId: number): Promise<{ configuredPostCodes: number[] }> => {
  return apiClient<{ configuredPostCodes: number[] }>({
    url: "/recruitment/configured-posts-step4",
    method: "GET",
    params: { rec_id: recId },
  });
};

export const finalizeStep4Api = async (recId: number): Promise<{ success: boolean; message: string }> => {
  return apiClient<{ success: boolean; message: string }>({
    url: "/recruitment/step4/finalize",
    method: "POST",
    data: { rec_id: recId },
  });
};

// ======================== STEP 5: EXPERIENCE MAPPING ========================

export interface PostExperienceItem {
  office_id?: number;
  rec_id?: number;
  post_code: number;
  experience: boolean;
  mandetory: boolean;
}

export interface UpdatePostExperiencePayload {
  rec_id: number;
  posts?: Array<{
    post_code: number | string;
    experience: boolean;
    mandetory: boolean;
  }>;
  post_code?: number;
  experience?: boolean;
  mandetory?: boolean;
}

export const getPostExperienceApi = async (recId: number, postCode?: number): Promise<{ success: boolean; data: PostExperienceItem[] }> => {
  return apiClient<{ success: boolean; data: PostExperienceItem[] }>({
    url: "/recruitment/post-experience",
    method: "GET",
    params: { rec_id: recId, post_code: postCode },
  });
};

export const updatePostExperienceApi = async (payload: UpdatePostExperiencePayload): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: "/recruitment/post-experience",
    method: "POST",
    data: payload,
  });
};

export const getConfiguredPostsStep5Api = async (recId: number): Promise<{ configuredPostCodes: number[] }> => {
  return apiClient<{ configuredPostCodes: number[] }>({
    url: "/recruitment/configured-posts-step5",
    method: "GET",
    params: { rec_id: recId },
  });
};

export const finalizeStep5Api = async (recId: number): Promise<{ success: boolean; message: string }> => {
  return apiClient<{ success: boolean; message: string }>({
    url: "/recruitment/step5/finalize",
    method: "POST",
    data: { rec_id: recId },
  });
};

// ======================== STEP 6: AGE FOR RESERVATION & CATEGORY FEES ========================

export interface PostCategoryAgeItem {
  pc_id?: number;
  office_id?: number;
  post_code: number;
  category: string;
  age_min: number;
  age_max: number;
  fee: number;
  enabled: boolean;
}

export interface UpdatePostCategoryAgePayload {
  rec_id?: number;
  post_code: number;
  categories: Array<{
    category: string;
    pc_id?: number | string;
    age_min?: number | string;
    age_max?: number | string;
    fee?: number | string;
    enabled?: boolean | number;
  }>;
}

export const getPostCategoryAgeApi = async (postCode: number, recId?: number): Promise<{ success: boolean; data: PostCategoryAgeItem[] }> => {
  return apiClient<{ success: boolean; data: PostCategoryAgeItem[] }>({
    url: "/recruitment/post-category-age",
    method: "GET",
    params: { post_code: postCode, rec_id: recId },
  });
};

export const updatePostCategoryAgeApi = async (payload: UpdatePostCategoryAgePayload): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: "/recruitment/post-category-age",
    method: "POST",
    data: payload,
  });
};

export const getConfiguredPostsStep6Api = async (recId: number): Promise<{ configuredPostCodes: number[] }> => {
  return apiClient<{ configuredPostCodes: number[] }>({
    url: "/recruitment/configured-posts-step6",
    method: "GET",
    params: { rec_id: recId },
  });
};

export const finalizeStep6Api = async (recId: number): Promise<{ success: boolean; message: string }> => {
  return apiClient<{ success: boolean; message: string }>({
    url: "/recruitment/step6/finalize",
    method: "POST",
    data: { rec_id: recId },
  });
};

// ======================== STEP 7: AGE CUT-OFF DATE ========================

export interface AgeCutoffDateData {
  office_id: number;
  post_code: number;
  id: number;
  cdate: string;
  enabled: boolean;
}

export interface UpdateAgeCutoffDatePayload {
  rec_id?: number;
  post_code: number;
  cdate: string;
  enabled?: boolean | number;
}

export const getAgeCutoffDateApi = async (postCode: number, recId?: number): Promise<{ success: boolean; data: AgeCutoffDateData }> => {
  return apiClient<{ success: boolean; data: AgeCutoffDateData }>({
    url: "/recruitment/age-cutoff-date",
    method: "GET",
    params: { post_code: postCode, rec_id: recId },
  });
};

export const updateAgeCutoffDateApi = async (payload: UpdateAgeCutoffDatePayload): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: "/recruitment/age-cutoff-date",
    method: "POST",
    data: payload,
  });
};

export const getConfiguredPostsStep7Api = async (recId: number): Promise<{ configuredPostCodes: number[] }> => {
  return apiClient<{ configuredPostCodes: number[] }>({
    url: "/recruitment/configured-posts-step7",
    method: "GET",
    params: { rec_id: recId },
  });
};

export const finalizeStep7Api = async (recId: number): Promise<{ success: boolean; message: string }> => {
  return apiClient<{ success: boolean; message: string }>({
    url: "/recruitment/step7/finalize",
    method: "POST",
    data: { rec_id: recId },
  });
};

// ======================== STEP 8: INSTRUCTIONS PAGE ========================

export interface InstructionPostItem {
  post_code: number;
  post_name: string;
  total_vacancy: string;
  pay_band: string;
  qualifications?: Array<any>;
  documents?: Array<any>;
  experience?: { experience?: boolean; mendatory?: boolean } | null;
  age_categories?: Array<any>;
  cutoff_date?: string;
  form_fields?: Array<string>;
}

export interface InstructionPageData {
  office_id: number;
  rec_id: number;
  post_code?: number;
  adv_no?: string;
  rec_number?: string;
  rec_title?: string;
  rec_date?: string;
  from_date?: string;
  to_date?: string;
  office_name?: string;
  office_code?: string;
  office_address?: string;
  state_code?: string;
  state_name?: string;
  district?: string;
  department?: string;
  posts?: InstructionPostItem[];
  total_vacancies?: number | string;
  post_name?: string;
  total_vacancy?: string;
  pay_band?: string;
  cutoff_date?: string;
  qualifications?: Array<any>;
  documents?: Array<any>;
  experience?: { experience?: boolean; mendatory?: boolean } | null;
  age_categories?: Array<any>;
  form_fields?: Array<string>;
  custom_instruction?: string;
  raw_instruction: string;
  rendered_instruction: string;
  doc_list_html: string;
  age_details_html: string;
}

export interface UpdateInstructionPagePayload {
  rec_id: number;
  post_code?: number;
  instruction: string;
}

export const getInstructionPageApi = async (recId: number, postCode?: number): Promise<{ success: boolean; data: InstructionPageData }> => {
  return apiClient<{ success: boolean; data: InstructionPageData }>({
    url: "/recruitment/instruction-page",
    method: "GET",
    params: { rec_id: recId, ...(postCode ? { post_code: postCode } : {}) },
  });
};

export const updateInstructionPageApi = async (payload: UpdateInstructionPagePayload): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: "/recruitment/instruction-page",
    method: "POST",
    data: payload,
  });
};

export const getConfiguredPostsStep8Api = async (recId: number): Promise<{ configuredPostCodes: number[] }> => {
  return apiClient<{ configuredPostCodes: number[] }>({
    url: "/recruitment/configured-posts-step8",
    method: "GET",
    params: { rec_id: recId },
  });
};

export const finalizeStep8Api = async (recId: number): Promise<{ success: boolean; message: string }> => {
  return apiClient<{ success: boolean; message: string }>({
    url: "/recruitment/step8/finalize",
    method: "POST",
    data: { rec_id: recId },
  });
};

// ======================== STEP 9: ACKNOWLEDGEMENT PAGE ========================

export interface AcknowledgementPageData extends InstructionPageData {
  custom_ack?: string;
  ack_page?: string;
  selected_post?: any;
}

export interface UpdateAcknowledgementPagePayload {
  rec_id: number;
  post_code: number;
  ack_page: string;
}

export const getAcknowledgementPageApi = async (recId: number, postCode?: number): Promise<{ success: boolean; data: AcknowledgementPageData }> => {
  return apiClient<{ success: boolean; data: AcknowledgementPageData }>({
    url: "/recruitment/acknowledgement-page",
    method: "GET",
    params: { rec_id: recId, ...(postCode ? { post_code: postCode } : {}) },
  });
};

export const updateAcknowledgementPageApi = async (payload: UpdateAcknowledgementPagePayload): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: "/recruitment/acknowledgement-page",
    method: "POST",
    data: payload,
  });
};

export const getConfiguredPostsStep9Api = async (recId: number): Promise<{ configuredPostCodes: number[] }> => {
  return apiClient<{ configuredPostCodes: number[] }>({
    url: "/recruitment/configured-posts-step9",
    method: "GET",
    params: { rec_id: recId },
  });
};

export const finalizeStep9Api = async (recId: number): Promise<{ success: boolean; message: string }> => {
  return apiClient<{ success: boolean; message: string }>({
    url: "/recruitment/step9/finalize",
    method: "POST",
    data: { rec_id: recId },
  });
};

// ======================== STEP 10: DASHBOARD LINKS & PUBLISH ========================

export interface DashboardLinkItem {
  office_id: number;
  rec_id: number;
  sl: number;
  link_name: string;
  link: string;
  link_desc: string;
  link_enabled: boolean;
  enable_date: string | null;
  stop_date: string | null;
  link_icon: string;
  is_file: boolean;
}

export interface DashboardLinkRecruitmentInfo {
  rec_id: number;
  office_id: number;
  rid: string;
  rec_number: string;
  rec_date: string;
  rec_details: string;
  public_url_generated: string;
  public_url_userdefined: string | null;
  start_date: string | null;
  end_date: string | null;
  current_step: number;
  published: number;
}

export interface DashboardLinksData {
  links: DashboardLinkItem[];
  is_published: boolean;
  public_url: string;
  site_url: string;
  recruitment: DashboardLinkRecruitmentInfo;
}

export interface GetDashboardLinksResponse {
  success: boolean;
  data: DashboardLinksData;
}

export interface SaveDashboardLinkPayload {
  rec_id: number;
  sl?: number;
  link_name: string;
  link_desc: string;
  link_enabled: number | boolean;
  enable_date?: string | null;
  stop_date?: string | null;
  link_icon: string;
  link_type: "url" | "file";
  manual_link?: string | null;
  file_name?: string | null;
  file_data?: string | null;
}

export const getDashboardLinksApi = async (recId: number): Promise<GetDashboardLinksResponse> => {
  return apiClient<GetDashboardLinksResponse>({
    url: "/recruitment/dashboard-links",
    method: "GET",
    params: { rec_id: recId },
  });
};

export const createDashboardLinkApi = async (
  payload: SaveDashboardLinkPayload
): Promise<{ success: boolean; message: string; data?: DashboardLinkItem }> => {
  return apiClient({
    url: "/recruitment/dashboard-links",
    method: "POST",
    data: payload,
  });
};

export const updateDashboardLinkApi = async (
  sl: number,
  payload: SaveDashboardLinkPayload
): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: `/recruitment/dashboard-links/${sl}`,
    method: "PUT",
    data: payload,
  });
};

export const deleteDashboardLinkApi = async (
  sl: number,
  recId: number
): Promise<{ success: boolean; message: string }> => {
  return apiClient({
    url: `/recruitment/dashboard-links/${sl}`,
    method: "DELETE",
    params: { rec_id: recId },
  });
};

export const getDashboardLinkFileBlobApi = async (filepath: string): Promise<Blob> => {
  const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
  const response = await axiosInstance.get("/recruitment/dashboard-links/file", {
    baseURL,
    params: { filepath },
    responseType: "blob",
    withCredentials: true,
  });
  return response.data;
};

export const publishRecruitmentApi = async (
  recId: number
): Promise<{ success: boolean; message: string; data: { rec_id: number; published: number; is_published: boolean } }> => {
  return apiClient({
    url: "/recruitment/publish",
    method: "POST",
    data: { rec_id: recId },
  });
};

export const unpublishRecruitmentApi = async (
  recId: number
): Promise<{ success: boolean; message: string; data: { rec_id: number; published: number; is_published: boolean } }> => {
  return apiClient({
    url: "/recruitment/unpublish",
    method: "POST",
    data: { rec_id: recId },
  });
};

// ======================== APPLICATION FORM PREVIEW (CODEIGNITER *_perview) ========================

export interface PreviewSelectOption {
  value: string;
  label: string;
}

export interface PreviewPost {
  post_code: number;
  post_name: string;
  total_vacancy: number;
  pay_band: string;
}

export interface PreviewSection {
  sec_id: number;
  sec_name: string;
  sec_label: string;
  sec_poition: number;
  copy_checkbox: boolean;
}

export interface PreviewField {
  fieldname: string;
  sec_id: number;
  fieldlabel: string;
  field_placeholder: string;
  fieldlength: number;
  input_type: string;
  is_date: boolean;
  div_size: string;
  dropdown_src: string;
  field_dependancy: string;
  mendatory: boolean;
  field_order: number;
}

export interface PreviewQualification {
  q_name: string;
  q_displayname: string;
  slno: number;
  mendatory: boolean;
}

export interface PreviewDocument {
  slno: number;
  docname: string;
  doc_display: string;
  mendatory: boolean;
  doc_size: number;
}

export interface ApplicationPreviewData {
  office_name: string;
  header_text: string;
  recruitment: {
    rec_id: number;
    rid: string;
    rec_number: string;
    rec_details: string;
    start_date: string | null;
    end_date: string | null;
    published: number;
  };
  posts: PreviewPost[];
  selected_post: PreviewPost | null;
  sections: PreviewSection[];
  fields: PreviewField[];
  dropdowns: Record<string, PreviewSelectOption[]>;
  rcategory_options: PreviewSelectOption[];
  lang_options: PreviewSelectOption[];
  center_options: PreviewSelectOption[];
  qualifications: PreviewQualification[];
  experience_step: boolean;
  experience_mandetory: boolean;
  documents: PreviewDocument[];
}

export const getApplicationPreviewApi = async (
  recId: number,
  postCode?: number
): Promise<{ success: boolean; data: ApplicationPreviewData }> => {
  return apiClient({
    url: "/recruitment/application-preview",
    method: "GET",
    params: {
      rec_id: recId,
      ...(postCode ? { post_code: postCode } : {}),
    },
  });
};

// ======================== PUBLIC RECRUITMENT LANDING PAGE ========================

export interface PublicRecruitmentLink {
  sl: number;
  link_name: string;
  link: string;
  link_desc: string;
  link_icon: string;
  is_file: boolean;
}

export interface PublicRecruitmentData {
  office_name: string;
  header_text: string;
  is_published: boolean;
  recruitment: {
    rec_id: number;
    rid: string;
    rec_number: string;
    rec_date: string;
    rec_details: string;
    public_url_generated: string;
    start_date: string | null;
    end_date: string | null;
    published: number;
  };
  posts: PreviewPost[];
  links: PublicRecruitmentLink[];
}

export const getPublicRecruitmentApi = async (
  rid: string
): Promise<{ success: boolean; data: PublicRecruitmentData }> => {
  return apiClient({
    url: `/public/recruitment/${encodeURIComponent(rid)}`,
    method: "GET",
  });
};

export const getPublicRecruitmentFileUrl = (rid: string, filepath: string): string => {
  const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
  return `${baseURL}/public/recruitment/${encodeURIComponent(rid)}/file?filepath=${encodeURIComponent(filepath)}`;
};



export interface PublicRecruitmentsListResponse {
  success: boolean;
  data: Recruitment[];
  meta: PublicRecruitmentMeta;
  filters: PublicRecruitmentFilters;
}

export const getPublicRecruitmentsApi = async (
  query: PublicRecruitmentQuery = {}
): Promise<PublicRecruitmentsListResponse> => {
  const params: Record<string, string | number> = {};
  if (query.page) params.page = query.page;
  if (query.limit) params.limit = query.limit;
  if (query.search?.trim()) params.search = query.search.trim();
  if (query.department && query.department !== "all") params.department = query.department;
  if (query.state && query.state !== "all") params.state = query.state;
  if (query.qualification && query.qualification !== "all") params.qualification = query.qualification;
  if (query.status && query.status.length > 0) params.status = query.status.join(",");
  if (query.sortBy) params.sortBy = query.sortBy;

  return apiClient<PublicRecruitmentsListResponse>({
    url: "/public/recruitment",
    method: "GET",
    params,
  });
};

export const recruitmentApi = async (): Promise<Recruitment[]> => {
  const res = await getPublicRecruitmentsApi({ page: 1, limit: 6 });
  return res?.data || [];
};