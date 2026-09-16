export interface AuditTrailData {
  slno: number;
  dateTime: string;
  user: string;
  ipAddress: string;
  visitPage: string;
  visitStatus: string;
}

export interface ManageUserLevelData {
  slno: number;
  levelId: string;
  levelName: string;
}

export interface ManageDepartmentUserData {
  slno: number;
  userId: string;
  userName: string;
  name: string;
  designation: string;
  officeName: string;
  mobileNo: string;
  activeStatus: string;
  userLevel: string;
  email?: string;
}
