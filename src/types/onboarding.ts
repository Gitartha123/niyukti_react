export interface OnboardingData {
  slno: number;
  departmentName: string;
  parentDepartmentName: string;
  agencyOrDepartmentPosition: string;
  departmentAddress: string;
  contactPersonName: string;
  contactPersonDesignation: string;
  mobileNo: string;
  emailId: string;
  action: string;
}

export interface ViewOnboardedData {
  slno: number;
  officeId: string;
  officeName: string;
  officeCode: string;
  officeAddress: string;
  districtName: string;
  enabled: 1 | 0;
  officeEmail: string;
  officeAdmin: string;
}
