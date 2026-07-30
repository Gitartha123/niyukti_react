import React, { useEffect, useState, useMemo } from "react";
import Table from "../../../components/Table/Table";
import UserManagementPageLayout from "../../../components/DashboardModules/UserManagement/UserManagementPageLayout";
import type { Column } from "../../../types/Table";
import { getAuditTrailData } from "../../../api/userManagementApi";
import type { AuditTrailData } from "../../../types/userManagement";

const AuditTrail: React.FC = () => {
  const [data, setData] = useState<AuditTrailData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getAuditTrailData();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch audit trail data", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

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
      />
    </UserManagementPageLayout>
  );
};

export default AuditTrail;
