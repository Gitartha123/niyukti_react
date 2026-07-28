import type { OnboardingData, ViewOnboardedData } from "../types/onboarding";

// Later this will use apiClient to fetch real data
export const getOnboardingData = async (): Promise<OnboardingData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          slno: 1,
          departmentName: "Health Department",
          parentDepartmentName: "Ministry of Health",
          agencyOrDepartmentPosition: "State Level",
          departmentAddress: "123 Health Ave, New Delhi",
          contactPersonName: "Dr. Ramesh Kumar",
          contactPersonDesignation: "Chief Medical Officer",
          mobileNo: "9876543210",
          emailId: "ramesh.kumar@health.gov.in",
          action: "Pending"
        },
        {
          slno: 2,
          departmentName: "Education Department",
          parentDepartmentName: "Ministry of Education",
          agencyOrDepartmentPosition: "District Level",
          departmentAddress: "456 Education St, Mumbai",
          contactPersonName: "Sita Sharma",
          contactPersonDesignation: "District Education Officer",
          mobileNo: "9876543211",
          emailId: "sita.sharma@edu.gov.in",
          action: "Approved"
        },
        {
          slno: 3,
          departmentName: "Public Works Department",
          parentDepartmentName: "Ministry of Infrastructure",
          agencyOrDepartmentPosition: "State Level",
          departmentAddress: "789 Build Rd, Bangalore",
          contactPersonName: "Rajiv Singh",
          contactPersonDesignation: "Superintending Engineer",
          mobileNo: "9876543212",
          emailId: "rajiv.singh@pwd.gov.in",
          action: "Rejected"
        }
      ]);
    }, 1000);
  });
};

export const getViewOnboardedData = async (): Promise<ViewOnboardedData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        {
          slno: 1,
          officeId: "OFF-001",
          officeName: "Directorate of Health Services",
          officeCode: "DHS-DL",
          officeAddress: "Sector 5, RK Puram, New Delhi",
          districtName: "South West Delhi",
          enabled: 1,
          officeEmail: "dhs@delhi.gov.in",
          officeAdmin: "Amit Sharma"
        },
        {
          slno: 2,
          officeId: "OFF-002",
          officeName: "State Education Board",
          officeCode: "SEB-MH",
          officeAddress: "Shivaji Nagar, Pune",
          districtName: "Pune",
          enabled: 1,
          officeEmail: "admin@seb.mh.gov.in",
          officeAdmin: "Priya Desai"
        },
        {
          slno: 3,
          officeId: "OFF-003",
          officeName: "Municipal Corporation Water Dept",
          officeCode: "MCWD-BLR",
          officeAddress: "MG Road, Bangalore",
          districtName: "Bangalore Urban",
          enabled: 0,
          officeEmail: "water@bbmp.gov.in",
          officeAdmin: "Kiran Kumar"
        }
      ]);
    }, 1000);
  });
};
