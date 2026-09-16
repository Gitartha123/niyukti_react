import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import TableLoader from "../../../components/Common/TableLoader";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getViewOnboardedData, getViewOnboardedFilters, resetOnboardedPassword } from "../../../api/onboardingApi";
import type { ViewOnboardedData } from "../../../types/onboarding";
import { RefreshCw, Plus } from "lucide-react";
import Button from "../../../components/Button/Button";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

const ViewOnboarded: React.FC = () => {
  const navigate = useNavigate();
  const { tableProps, apiParams, setPage } = useServerTable(10, 'office_id', 'desc');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [resettingOfficeId, setResettingOfficeId] = useState<number | null>(null);
  const loggedInUserLevel = useSelector((state: any) => state.auth.user?.user_level);

  const handleResetPassword = async (officeId: number) => {
    setResettingOfficeId(officeId);
    try {
      const response = await resetOnboardedPassword(officeId);
      toast.success(response.message || "Password reset successfully");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to reset password");
    } finally {
      setResettingOfficeId(null);
    }
  };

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
      cell: (item) => (
        loggedInUserLevel === 0 ? (
          <Button 
            type="button"
            disabled={resettingOfficeId === item.office_id}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleResetPassword(item.office_id);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white rounded-lg transition-colors shadow-sm ${
              resettingOfficeId === item.office_id 
                ? 'bg-indigo-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500/50'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${resettingOfficeId === item.office_id ? 'animate-spin' : ''}`} />
            {resettingOfficeId === item.office_id ? 'Resetting...' : 'Reset Password'}
          </Button>
        ) : (
          <span className="text-gray-400 text-xs italic">N/A</span>
        )
      ),
    },
  ], [filtersData, loggedInUserLevel, resettingOfficeId]);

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
