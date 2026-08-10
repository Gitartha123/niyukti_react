import React, { useState, useMemo } from "react";
import { useQuery } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import TableLoader from "../../../components/Common/TableLoader";
import type { Column } from "../../../types/Table";
import { getViewOnboardedData } from "../../../api/onboardingApi";
import type { ViewOnboardedData } from "../../../types/onboarding";
import { RefreshCw, Plus } from "lucide-react";
import Button from "../../../components/Button/Button";

const ViewOnboarded: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['office-list', currentPage, limit],
    queryFn: () => getViewOnboardedData({ page: currentPage, limit }),
  });

  const data = queryResult?.data || [];
  const totalItems = queryResult?.meta?.totalItems || data.length;

  const columns: Column<ViewOnboardedData>[] = useMemo(() => [
    { header: "Office ID", accessorKey: "office_id" },
    { header: "Office Name", accessorKey: "office_name" },
    { header: "Office Code", accessorKey: "office_code" },
    { header: "Address", accessorKey: "office_address" },
    { header: "District", accessorKey: "district" },
    { 
      header: "Status", 
      accessorKey: "rec_enable",
      cell: (item) => (
        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
          item.rec_enable === 1 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
        }`}>
          {item.rec_enable === 1 ? 'Enabled' : 'Disabled'}
        </span>
      )
    },
    { header: "Email", accessorKey: "office_email" },
    { header: "Admin", accessorKey: "office_admin" },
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
  ], []);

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
          pagination={{
            currentPage,
            totalPages: Math.max(1, Math.ceil(totalItems / limit)),
            totalItems,
            itemsPerPage: limit,
            onPageChange: (page) => setCurrentPage(page),
          }}
          actionButton={
            <Button 
              className="flex items-center gap-2" 
              onClick={() => console.log('Create New Office clicked')} 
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
