import type { AuditTrailData, ManageUserLevelData, ManageDepartmentUserData } from "../types/userManagement";
import { apiClient } from "./apiClient";
import forge from "node-forge";

const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAyywF4w/asHGpbhR9q6Zp
cS6w0mkfBuEffZ5tYub202WNmhUZGviHjCuBjxNcxM16NSN6IlKxIXOrjPLRewnA
gwLyLZu4ff5HPp7+e5U7KYOddxXrvhNiZ+8PzoV/DqtcssBDhB585G5H5Rg6M8v3
ptmZNGOoI9lH9QJpDyr6LhOcZsgl0N+7EFlj6FoOTXjlDwaDsqUUVQvaBMAx+Sgp
NuseEHaGnhmdk3Cbp7poUt4fjqxa7Gl0CXLGhDZPcbWmEkAGYQtcpdJSnOOjINmH
kg3nl2vZ+G9yhDUNXK7mMNBOzgS74bzZ1GjQJ7XOHwybDb6X2MZ6sq6phGUNhyL7
twIDAQAB
-----END PUBLIC KEY-----`;

export const login = async (username: string, password: string): Promise<any> => {
    const publicKey = forge.pki.publicKeyFromPem(PUBLIC_KEY);
    const encryptedBytes = publicKey.encrypt(password, 'RSA-OAEP');
    const encryptedPassword = forge.util.encode64(encryptedBytes);
    
    if (!encryptedPassword) {
        throw new Error("Password encryption failed");
    }

    return apiClient({
        url: '/auth/login',
        method: 'POST',
        data: { username, encryptedPassword },
    });
};

export const logoutUser = async (): Promise<any> => {
    return apiClient({
        url: '/auth/logout',
        method: 'POST',
        data: {}
    });
};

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



