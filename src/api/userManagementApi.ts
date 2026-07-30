import type { AuditTrailData, ManageUserLevelData, ManageDepartmentUserData } from "../types/userManagement";

export const getAuditTrailData = async (): Promise<AuditTrailData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          slno: 1,
          dateTime: "2026-07-30 10:15:00",
          user: "admin",
          ipAddress: "192.168.1.10",
          visitPage: "/dashboard",
          visitStatus: "Success"
        },
        {
          slno: 2,
          dateTime: "2026-07-30 11:20:00",
          user: "john_doe",
          ipAddress: "192.168.1.15",
          visitPage: "/master-data/documents",
          visitStatus: "Success"
        }
      ]);
    }, 1000);
  });
};

export const getManageUserLevelData = async (): Promise<ManageUserLevelData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          slno: 1,
          levelId: "L001",
          levelName: "Super Admin"
        },
        {
          slno: 2,
          levelId: "L002",
          levelName: "Department Admin"
        }
      ]);
    }, 1000);
  });
};

export const getManageDepartmentUserData = async (): Promise<ManageDepartmentUserData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          slno: 1,
          userId: "U001",
          userName: "admin_dept",
          name: "Admin Department",
          designation: "Manager",
          officeName: "Head Office",
          mobileNo: "9876543210",
          activeStatus: "Active",
          userLevel: "Department Admin"
        }
      ]);
    }, 1000);
  });
};
