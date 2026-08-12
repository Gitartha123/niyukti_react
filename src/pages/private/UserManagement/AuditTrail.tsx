import React, { useState, useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import Table from "../../../components/Table/Table";
import UserManagementPageLayout from "../../../components/DashboardModules/UserManagement/UserManagementPageLayout";
import type { Column } from "../../../types/Table";
import { getAuditTrailData } from "../../../api/userManagementApi";
import type { AuditTrailData } from "../../../types/userManagement";

const AuditTrail: React.FC = () => {
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ["auditTrail", page, limit],
    queryFn: () => getAuditTrailData({ page, limit }),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  if (isError) {
    console.error("Failed to fetch audit trail data");
  }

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
    },
    {
      header: "User",
      accessorKey: "user",
      className: "font-medium text-gray-900 dark:text-white",
    },
    {
      header: "IP Address",
      accessorKey: "ipAddress",
      className: "text-gray-600 dark:text-gray-300",
    },
    {
      header: "Visit Page",
      accessorKey: "visitPage",
      className: "text-gray-600 dark:text-gray-300",
    },
    {
      header: "Visit Status",
      accessorKey: "visitStatus",
      className: "text-gray-600 dark:text-gray-300",
    },
  ], []);

  return (
    <UserManagementPageLayout title="Audit Trail" isLoading={isLoading}>
      <Table
        columns={columns}
        data={data}
        title="Audit Trail Records"
        emptyMessage="No records found."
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
