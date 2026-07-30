export interface ManageAppInputFieldData {
  slno: number;
  fieldName: string;
  fieldType: string;
  fieldLabel: string;
  fieldLength: number;
  action: string;
}

export interface ManageQualificationData {
  qualificationId: string;
  qualificationName: string;
  qualificationDisplayName: string;
}

export interface ManageDocumentData {
  slno: number;
  documentName: string;
  documentDisplayName: string;
}

export interface ManageReservationCategoryData {
  slno: number;
  category: string;
}

export interface ManageRejectionGroundData {
  slno: number;
  postCode: string;
  groundId: string;
  rejectionGroundAction: string;
}

