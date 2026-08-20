import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import TableLoader from "../../../components/Common/TableLoader";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getViewOnboardedData, getViewOnboardedFilters } from "../../../api/onboardingApi";
import type { ViewOnboardedData } from "../../../types/onboarding";
import { RefreshCw, Plus } from "lucide-react";
import Button from "../../../components/Button/Button";

const ViewOnboarded: React.FC = () => {
  const navigate = useNavigate();
  const { tableProps, apiParams, setPage } = useServerTable(10, 'office_id', 'desc');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['office-list', apiParams],
    queryFn: () => getViewOnboardedData(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  const { data: filtersData, isFetching: isFilterLoading } = useQuery({
    queryKey: ["officeListFilters"],
    queryFn: getViewOnboardedFilters,
    enabled: isFilterOpen,
  });

  const columns: Column<ViewOnboardedData>[] = useMemo(() => [
    { header: "Office ID", accessorKey: "office_id", sortable: true },
    { header: "Office Name", accessorKey: "office_name", sortable: true },
    { header: "Office Code", accessorKey: "office_code", sortable: true },
    { header: "Address", accessorKey: "office_address", sortable: true },
    { 
      header: "District", 
      accessorKey: "district", 
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.districts?.map((f: string) => ({ label: f, value: f })) || []
    },
    { 
      header: "Status", 
      accessorKey: "rec_enable",
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.status?.map((f: string) => ({ label: f, value: f })) || [],
      cell: (item) => (
        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
          item.rec_enable === 1 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
        }`}>
          {item.rec_enable === 1 ? 'Enabled' : 'Disabled'}
        </span>
      )
    },
    { header: "Email", accessorKey: "office_email", sortable: true },
    { header: "Admin", accessorKey: "office_admin", sortable: true },
    {
      header: "Action",
      cell: () => (
        <Button 
          onClick={() => console.log('Reset Password Clicked')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500/50 transition-colors shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset Password
        </Button>
      ),
    },
  ], [filtersData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">View Onboarded</h1>
      </div>

      {isLoading ? (
        <TableLoader />
      ) : isError ? (
        <div className="p-4 text-center text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
          Failed to load office list. Please try again.
        </div>
      ) : (
        <Table
          columns={columns}
          data={data}
          title="Onboarded Offices"
          emptyMessage="No onboarded offices found."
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
          actionButton={
            <Button 
              className="flex items-center gap-2" 
              onClick={() => navigate('/onboarding/add')} 
            >
              <Plus className="w-4 h-4" />
              <span>Create New Office</span>
            </Button>
          }
        />
      )}
    </div>
  );
};

export default ViewOnboarded;
