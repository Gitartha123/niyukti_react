import type { ManageAppInputFieldData, ManageQualificationData, ManageDocumentData, ManageReservationCategoryData, ManageRejectionGroundData } from "../types/managedata";

export const getManageAppInputFieldData = async (): Promise<ManageAppInputFieldData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          slno: 1,
          fieldName: "firstName",
          fieldType: "Text",
          fieldLabel: "First Name",
          fieldLength: 50,
          action: "Pending"
        },
        {
          slno: 2,
          fieldName: "emailId",
          fieldType: "Email",
          fieldLabel: "Email ID",
          fieldLength: 100,
          action: "Approved"
        }
      ]);
    }, 1000);
  });
};

export const getManageQualificationData = async (): Promise<ManageQualificationData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          qualificationId: "Q001",
          qualificationName: "Bachelor of Technology",
          qualificationDisplayName: "B.Tech"
        },
        {
          qualificationId: "Q002",
          qualificationName: "Master of Science",
          qualificationDisplayName: "M.Sc"
        }
      ]);
    }, 1000);
  });
};

export const getManageDocumentData = async (): Promise<ManageDocumentData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          slno: 1,
          documentName: "Aadhar Card",
          documentDisplayName: "Aadhar"
        },
        {
          slno: 2,
          documentName: "Permanent Account Number",
          documentDisplayName: "PAN Card"
        }
      ]);
    }, 1000);
  });
};

export const getManageReservationCategoryData = async (): Promise<ManageReservationCategoryData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          slno: 1,
          category: "Unreserved (UR)"
        },
        {
          slno: 2,
          category: "Other Backward Classes (OBC)"
        },
        {
          slno: 3,
          category: "Scheduled Castes (SC)"
        },
        {
          slno: 4,
          category: "Scheduled Tribes (ST)"
        }
      ]);
    }, 1000);
  });
};

export const getManageRejectionGroundData = async (): Promise<ManageRejectionGroundData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          slno: 1,
          postCode: "PC001",
          groundId: "RG001",
          rejectionGroundAction: "Reject due to age limit"
        },
        {
          slno: 2,
          postCode: "PC002",
          groundId: "RG002",
          rejectionGroundAction: "Reject due to missing documents"
        }
      ]);
    }, 1000);
  });
};
