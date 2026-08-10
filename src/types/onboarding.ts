export interface OnboardingData {
  rslno: number;
  rname: string;
  pdept: string;
  rlevel: string;
  radd: string;
  state: string;
  district: string;
  conname: string;
  conmobile: string;
  conemail: string;
  condesg: string;
  rnote: string;
  office_created: number;
  office_id: number;
  rejected: number;
}

export interface ViewOnboardedData {
  office_id: number;
  office_name: string;
  office_code: string;
  office_address: string;
  state_code: string;
  district: string;
  rec_enable: number;
  office_email: string;
  office_admin: string | null;
}
