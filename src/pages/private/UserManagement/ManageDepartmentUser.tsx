import React, { useEffect, useState, useMemo } from "react";
import Table from "../../../components/Table/Table";
import UserManagementPageLayout from "../../../components/DashboardModules/UserManagement/UserManagementPageLayout";
import type { Column } from "../../../types/Table";
import { getManageDepartmentUserData } from "../../../api/userManagementApi";
import type { ManageDepartmentUserData } from "../../../types/userManagement";
import Button from "../../../components/Button/Button";

const ManageDepartmentUser: React.FC = () => {
  const [data, setData] = useState<ManageDepartmentUserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getManageDepartmentUserData();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch department user data", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const columns = useMemo<Column<ManageDepartmentUserData>[]>(() => [
    {
      header: "Sl No",
      accessorKey: "slno",
      className: "w-16 text-center text-gray-500 dark:text-gray-400 font-medium",
    },
    {
      header: "User ID",
      accessorKey: "userId",
      className: "font-medium text-gray-900 dark:text-white",
    },
    {
      header: "User Name",
      accessorKey: "userName",
      className: "font-medium text-gray-900 dark:text-white",
    },
    {
      header: "Name",
      accessorKey: "name",
      className: "font-medium text-gray-900 dark:text-white",
    },
    {
      header: "Designation",
      accessorKey: "designation",
      className: "text-gray-600 dark:text-gray-300",
    },
    {
      header: "Office Name",
      accessorKey: "officeName",
      className: "text-gray-600 dark:text-gray-300",
    },
    {
      header: "Mobile No",
      accessorKey: "mobileNo",
      className: "text-gray-600 dark:text-gray-300",
    },
    {
      header: "Active Status",
      accessorKey: "activeStatus",
      className: "text-gray-600 dark:text-gray-300",
    },
    {
      header: "User Level",
      accessorKey: "userLevel",
      className: "text-gray-600 dark:text-gray-300",
    },
    {
      header: "Action",
      accessorKey: "slno",
      className: "w-40 text-center",
      cell: () => {
        return (
          <div className="flex justify-center space-x-2">
            <Button 
              className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              Edit
            </Button>
            <Button 
              className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors shadow-sm"
            >
              Delete
            </Button>
          </div>
        );
      },
    },
  ], []);

  return (
    <UserManagementPageLayout title="Manage Department User" isLoading={isLoading}>
      <Table
        columns={columns}
        data={data}
        title="Department Users"
        emptyMessage="No department users found."
      />
    </UserManagementPageLayout>
  );
};

export default ManageDepartmentUser;
