import React, { useState, useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import Table from "../../../components/Table/Table";
import UserManagementPageLayout from "../../../components/DashboardModules/UserManagement/UserManagementPageLayout";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getManageDepartmentUserData, getManageDepartmentUserFilters } from "../../../api/userManagementApi";
import type { ManageDepartmentUserData } from "../../../types/userManagement";
import Button from "../../../components/Button/Button";

const ManageDepartmentUser: React.FC = () => {
  const navigate = useNavigate();
  const { tableProps, apiParams, setPage } = useServerTable(10, 'userId', 'asc');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ["manageDepartmentUser", apiParams],
    queryFn: () => getManageDepartmentUserData(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  if (isError) {
    console.error("Failed to fetch department user data");
  }

  const { data: filtersData, isFetching: isFilterLoading } = useQuery({
    queryKey: ["manageDepartmentUserFilters"],
    queryFn: getManageDepartmentUserFilters,
    enabled: isFilterOpen,
  });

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
      sortable: true
    },
    {
      header: "User Name",
      accessorKey: "userName",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true
    },
    {
      header: "Name",
      accessorKey: "name",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true
    },
    {
      header: "Designation",
      accessorKey: "designation",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.designations?.map((d: string) => ({ label: d, value: d })) || []
    },
    {
      header: "Office Name",
      accessorKey: "officeName",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.officeCodes?.map((o: string) => ({ label: o, value: o })) || []
    },
    {
      header: "Mobile No",
      accessorKey: "mobileNo",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true
    },
    {
      header: "Active Status",
      accessorKey: "activeStatus",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.activeStatuses?.map((s: string) => ({ label: s, value: s })) || []
    },
    {
      header: "User Level",
      accessorKey: "userLevel",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.userLevels?.map((l: string) => ({ label: l, value: l })) || []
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
  ], [filtersData]);

  return (
    <UserManagementPageLayout title="Manage Department User" isLoading={isLoading}>
      <Table
        columns={columns}
        data={data}
        title="Department Users"
        emptyMessage="No department users found."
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
        actionButton={
          <Button className="flex items-center gap-2" onClick={() => navigate('/users/department/add')}>
            <Plus className="w-4 h-4" />
            <span>Add new user</span>
          </Button>
        }
      />
    </UserManagementPageLayout>
  );
};

export default ManageDepartmentUser;
