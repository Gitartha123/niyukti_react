export interface ManageAppInputFieldData {
  slno: number;
  fieldname: string;
  fieldtype: string;
  fieldlabel: string;
  fieldlength: string;
  filed_placeholder: string;
  sec_id: number;
  field_type: string;
  is_date: number;
  div_size: number;
  validation_rules: string;
  dropdown_src: string;
  field_dependancy: string;
  dependancy_value: string;
}

export interface ManageQualificationData {
  q_id: number;
  office_id: number;
  post_code: number;
  q_name: string;
  q_displayname: string;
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

