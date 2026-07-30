import type { ManageUrlsData } from "../types/authorizationMatrix";

export const getManageUrlsData = async (): Promise<ManageUrlsData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          slno: 1,
          urlId: "URL001",
          controllerName: "UserController",
          controllerDescription: "Handles user related operations",
          functionName: "getUser",
          functionDescription: "Fetches user details"
        },
        {
          slno: 2,
          urlId: "URL002",
          controllerName: "MasterDataController",
          controllerDescription: "Handles master data operations",
          functionName: "getQualifications",
          functionDescription: "Fetches all qualifications"
        }
      ]);
    }, 1000);
  });
};
