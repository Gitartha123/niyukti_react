import React, { useMemo, useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import Table from "../../../components/Table/Table";
import UserManagementPageLayout from "../../../components/DashboardModules/UserManagement/UserManagementPageLayout";
import type { Column } from "../../../types/Table";
import { getAuditTrailData, getAuditLogFilters } from "../../../api/userManagementApi";
import type { AuditTrailData } from "../../../types/userManagement";
import { useServerTable } from "../../../hooks/useServerTable";

const AuditTrail: React.FC = () => {
  const { tableProps, apiParams, setPage } = useServerTable(10, 'dateTime', 'desc');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ["auditTrail", apiParams],
    queryFn: () => getAuditTrailData(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  if (isError) {
    console.error("Failed to fetch audit trail data");
  }

  const { data: filtersData, isFetching: isFilterLoading } = useQuery({
    queryKey: ["auditTrailFilters"],
    queryFn: getAuditLogFilters,
    enabled: isFilterOpen,
  });

  const columns = useMemo<Column<AuditTrailData>[]>(() => [
    {
      header: "Sl No",
      accessorKey: "slno",
      className: "w-20 text-center text-gray-500 dark:text-gray-400 font-medium",
    },
    {
      header: "Date and Time",
      accessorKey: "dateTime",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true,
      filterable: true,
      filterType: "date-range",
      filterOptions: [
        { label: "Current Month", value: "current_month" },
        { label: "Last 3 Months", value: "last_3_months" },
        { label: "Current Year", value: "current_year" },
        { label: "Last Year", value: "last_year" },
        { label: "Custom Date Range", value: "date_range" }
      ]
    },
    {
      header: "User",
      accessorKey: "user",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.users?.map((u: string) => ({ label: u, value: u })) || []
    },
    {
      header: "IP Address",
      accessorKey: "ipAddress",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true
    },
    {
      header: "Visit Page",
      accessorKey: "visitPage",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true
    },
    {
      header: "Visit Status",
      accessorKey: "visitStatus",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.visitStatuses?.map((s: string) => ({ label: s, value: s })) || []
    },
  ], [filtersData]);

  return (
    <UserManagementPageLayout title="Audit Trail" isLoading={isLoading}>
      <Table
        columns={columns}
        data={data}
        title="Audit Trail Records"
        emptyMessage="No records found."
        {...tableProps}
        onFilterClick={() => setIsFilterOpen(true)}
        isFilterLoading={isFilterLoading}
        pagination={meta ? {
          currentPage: meta.currentPage,
          itemsPerPage: meta.itemsPerPage,
          totalItems: meta.totalItems,
          totalPages: meta.totalPages,
          onPageChange: (newPage) => setPage(newPage)
        } : undefined}
      />
    </UserManagementPageLayout>
  );
};

export default AuditTrail;
