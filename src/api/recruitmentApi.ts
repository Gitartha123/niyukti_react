import type { Recruitment } from "../types/recruitment";
import { apiClient } from "./apiClient";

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


export const recruitmentApi = async (): Promise<Recruitment[]> => {

    return new Promise((resolve) => {

        setTimeout(() => {
            resolve([
                {
                    id: 1,
                    title: "Junior Engineer Recruitment 2025",
                    department: "Public Works Department (PWD)",
                    location: "New Delhi",
                    postedOn: "05 July 2025",
                    lastDate: "28 July 2025",
                    vacancies: 245,
                    status: "Active",
                },
                {
                    id: 2,
                    title: "Staff Nurse Recruitment 2025",
                    department: "Ministry of Health",
                    location: "Delhi",
                    postedOn: "01 July 2025",
                    lastDate: "24 July 2025",
                    vacancies: 120,
                    status: "Active",
                },
                {
                    id: 3,
                    title: "Assistant Professor Recruitment",
                    department: "Higher Education Department",
                    location: "Uttar Pradesh",
                    postedOn: "30 June 2025",
                    lastDate: "20 July 2025",
                    vacancies: 82,
                    status: "Closing Soon",
                },
                {
                    id: 4,
                    title: "Assistant Professor Recruitment",
                    department: "Higher Education Department",
                    location: "Uttar Pradesh",
                    postedOn: "30 June 2025",
                    lastDate: "20 July 2025",
                    vacancies: 82,
                    status: "Closing Soon",
                },
            ])
        }, 2000)
    })
}