import React, { useEffect, useState, useMemo } from "react";
import Table from "../../../components/Table/Table";
import TableLoader from "../../../components/Common/TableLoader";
import type { Column } from "../../../types/Table";
import { getOnboardingData } from "../../../api/onboardingApi";
import type { OnboardingData } from "../../../types/onboarding";
import Button from "../../../components/Button/Button";

const ManageOnboard: React.FC = () => {
  const [data, setData] = useState<OnboardingData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getOnboardingData();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch onboarding data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const columns: Column<OnboardingData>[] = useMemo(() => [
    { header: "Sl. No.", accessorKey: "slno" },
    { header: "Department Name", accessorKey: "departmentName" },
    { header: "Parent Department", accessorKey: "parentDepartmentName" },
    { header: "Position", accessorKey: "agencyOrDepartmentPosition" },
    { header: "Address", accessorKey: "departmentAddress" },
    { header: "Contact Person", accessorKey: "contactPersonName" },
    { header: "Designation", accessorKey: "contactPersonDesignation" },
    { header: "Mobile No.", accessorKey: "mobileNo" },
    { header: "Email ID", accessorKey: "emailId" },
    {
      header: "Action",
      accessorKey: "action",
      cell: (item) => {
        if (item.action === "Pending") {
          return (
            <div className="flex items-center gap-2">
              <Button 
                onClick={() => console.log('Approve', item.slno)}
                className="px-3 py-1 text-xs font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors shadow-sm"
              >
                Approve
              </Button>
              <Button 
                onClick={() => console.log('Reject', item.slno)}
                className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm"
              >
                Reject
              </Button>
            </div>
          );
        }

        let badgeStyle = "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
        if (item.action === "Approved") {
          badgeStyle = "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
        } else if (item.action === "Rejected") {
          badgeStyle = "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
        }

        return (
          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${badgeStyle}`}>
            {item.action}
          </span>
        );
      },
    },
  ], []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Manage Onboarding</h1>
      </div>

      {isLoading ? (
        <TableLoader />
      ) : (
        <Table
          columns={columns}
          data={data}
          title="Onboarding Requests"
          emptyMessage="No onboarding requests found."
        />
      )}
    </div>
  );
};

export default ManageOnboard;
