import React, { useState, useMemo } from "react";
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { CheckCircle, XCircle } from "lucide-react";
import Table from "../../../components/Table/Table";
import TableLoader from "../../../components/Common/TableLoader";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getOnboardingData, getOnboardingFilters } from "../../../api/onboardingApi";
import type { OnboardingData } from "../../../types/onboarding";
import Button from "../../../components/Button/Button";

const ManageOnboard: React.FC = () => {
  const { tableProps, apiParams, setPage } = useServerTable(10, 'id', 'desc');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['onboarding', apiParams],
    queryFn: () => getOnboardingData(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  const { data: filtersData, isFetching: isFilterLoading } = useQuery({
    queryKey: ["onboardingFilters"],
    queryFn: getOnboardingFilters,
    enabled: isFilterOpen,
  });

  const columns: Column<OnboardingData>[] = useMemo(() => [
    { header: "Sl. No.", accessorKey: "rslno", sortable: true },
    { header: "Department Name", accessorKey: "rname", sortable: true },
    { 
      header: "Parent Department", 
      accessorKey: "pdept", 
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.parentDepartments?.map((f: string) => ({ label: f, value: f })) || []
    },
    { 
      header: "Position", 
      accessorKey: "rlevel", 
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.positions?.map((f: string) => ({ label: f, value: f })) || []
    },
    { header: "Address", accessorKey: "radd", sortable: true },
    { header: "Contact Person", accessorKey: "conname", sortable: true },
    { 
      header: "Designation", 
      accessorKey: "condesg", 
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.designations?.map((f: string) => ({ label: f, value: f })) || []
    },
    { header: "Mobile No.", accessorKey: "conmobile", sortable: true },
    { header: "Email ID", accessorKey: "conemail", sortable: true },
    {
      header: "Action",
      accessorKey: "office_created",
      cell: (item) => {
        const isPending = item.office_created === 0 && item.rejected === 0;
        const isApproved = item.office_created === 1;
        const isRejected = item.rejected === 1;

        if (isPending) {
          return (
            <div className="flex items-center justify-center gap-2">
              <button 
                onClick={() => console.log('Approve', item.rslno)}
                className="p-1 text-green-600 hover:text-green-800 transition-colors"
                title="Approve"
              >
                <CheckCircle size={18} />
              </button>
              <button 
                onClick={() => console.log('Reject', item.rslno)}
                className="p-1 text-red-600 hover:text-red-800 transition-colors"
                title="Reject"
              >
                <XCircle size={18} />
              </button>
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
  ], [filtersData]);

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
          {...tableProps}
          onFilterClick={() => setIsFilterOpen(true)}
          isFilterLoading={isFilterLoading}
          pagination={meta ? {
            currentPage: meta.currentPage,
            totalPages: meta.totalPages,
            totalItems: meta.totalItems,
            itemsPerPage: meta.itemsPerPage,
            onPageChange: (newPage) => setPage(newPage)
          } : undefined}
        />
      )}
    </div>
  );
};

export default ManageOnboard;
