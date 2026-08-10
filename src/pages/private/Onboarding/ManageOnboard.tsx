import React, { useState, useMemo } from "react";
import { useQuery } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import TableLoader from "../../../components/Common/TableLoader";
import type { Column } from "../../../types/Table";
import { getOnboardingData } from "../../../api/onboardingApi";
import type { OnboardingData } from "../../../types/onboarding";
import Button from "../../../components/Button/Button";

const ManageOnboard: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['onboarding', currentPage, limit],
    queryFn: () => getOnboardingData({ page: currentPage, limit }),
  });

  const data = queryResult?.data || [];
  const totalItems = queryResult?.meta?.totalItems || data.length;

  const columns: Column<OnboardingData>[] = useMemo(() => [
    { header: "Sl. No.", accessorKey: "rslno" },
    { header: "Department Name", accessorKey: "rname" },
    { header: "Parent Department", accessorKey: "pdept" },
    { header: "Position", accessorKey: "rlevel" },
    { header: "Address", accessorKey: "radd" },
    { header: "Contact Person", accessorKey: "conname" },
    { header: "Designation", accessorKey: "condesg" },
    { header: "Mobile No.", accessorKey: "conmobile" },
    { header: "Email ID", accessorKey: "conemail" },
    {
      header: "Action",
      accessorKey: "office_created",
      cell: (item) => {
        const isPending = item.office_created === 0 && item.rejected === 0;
        const isApproved = item.office_created === 1;
        const isRejected = item.rejected === 1;

        if (isPending) {
          return (
            <div className="flex items-center gap-2">
              <Button 
                onClick={() => console.log('Approve', item.rslno)}
                className="px-3 py-1 text-xs font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors shadow-sm"
              >
                Approve
              </Button>
              <Button 
                onClick={() => console.log('Reject', item.rslno)}
                className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm"
              >
                Reject
              </Button>
            </div>
          );
        }

        let badgeStyle = "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
        let statusText = "Unknown";
        
        if (isApproved) {
          badgeStyle = "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
          statusText = "Approved";
        } else if (isRejected) {
          badgeStyle = "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
          statusText = "Rejected";
        }

        return (
          <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${badgeStyle}`}>
            {statusText}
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
      ) : isError ? (
        <div className="p-4 text-center text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
          Failed to load onboarding requests. Please try again.
        </div>
      ) : (
        <Table
          columns={columns}
          data={data}
          title="Onboarding Requests"
          emptyMessage="No onboarding requests found."
          pagination={{
            currentPage,
            totalPages: Math.max(1, Math.ceil(totalItems / limit)),
            totalItems,
            itemsPerPage: limit,
            onPageChange: (page) => setCurrentPage(page),
          }}
        />
      )}
    </div>
  );
};

export default ManageOnboard;
