export type RecruitmentStatus = "Active" | "Closing Soon" | "Upcoming" | "Closed";

export interface Recruitment {
    id: string;
    recId: number;
    officeId: number;
    rid: string;
    recNumber: string;
    title: string;
    postNames: string;
    postCount: number;
    department: string;
    stateCode: string;
    stateName: string;
    district: string;
    location: string;
    postedOn: string | null;
    startDate: string | null;
    lastDate: string | null;
    vacancies: number;
    status: RecruitmentStatus;
    publicPath: string;
    adFilePath: string | null;
    qualifications: string[];
}

export interface RecruitmentFilterOption {
    value: string;
    label: string;
}

export interface PublicRecruitmentFilters {
    departments: RecruitmentFilterOption[];
    states: RecruitmentFilterOption[];
    qualifications: RecruitmentFilterOption[];
}

export interface PublicRecruitmentQuery {
    page?: number;
    limit?: number;
    search?: string;
    department?: string;
    state?: string;
    qualification?: string;
    status?: string[];
    sortBy?: "latest" | "oldest" | "lastDate" | "vacancies";
}

export interface PublicRecruitmentMeta {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
}
