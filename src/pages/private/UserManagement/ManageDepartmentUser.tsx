import React, { useState, useMemo } from "react";
import { useQuery, keepPreviousData, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import Table from "../../../components/Table/Table";
import UserManagementPageLayout from "../../../components/DashboardModules/UserManagement/UserManagementPageLayout";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getManageDepartmentUserData, getManageDepartmentUserFilters, toggleUserStatus } from "../../../api/userManagementApi";
import type { ManageDepartmentUserData } from "../../../types/userManagement";
import Button from "../../../components/Button/Button";
import { useSelector } from "react-redux";
import { type RootState } from "../../../redux/store";
import { Edit2, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { toast } from "react-toastify";

const ManageDepartmentUser: React.FC = () => {
  const navigate = useNavigate();
  const loggedInUserLevel = useSelector((state: RootState) => state.auth.user?.user_level);
  const isSystemAdmin = loggedInUserLevel === 1;
  const pageTitle = isSystemAdmin ? "Office Users" : "Department Users";

  const { tableProps, apiParams, setPage } = useServerTable(10, 'userId', 'desc');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const currentUserId = useSelector((state: RootState) => state.auth.user?.user_id);

  const queryClient = useQueryClient();

  const toggleMutation = useMutation({
    mutationFn: (userId: number) => toggleUserStatus(userId),
    onSuccess: (response, variables) => {
      // Update cache directly to avoid refetching immediately
      queryClient.setQueryData(["manageDepartmentUser", apiParams], (oldData: any) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          data: oldData.data.map((user: any) => 
            user.userId === variables 
              ? { ...user, activeStatus: response.active ? "Active" : "Inactive" } 
              : user
          )
        };
      });
      toast.success(response.message);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to toggle status');
    }
  });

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
      cell: (row) => {
        const isCurrentUser = String(row.userId) === String(currentUserId);
        const isActive = row.activeStatus === "Active";

        return (
          <div className="flex justify-center space-x-2">
            {!isCurrentUser && (
              <button 
                onClick={() => toggleMutation.mutate(Number(row.userId))}
                className={`p-1 transition-colors ${isActive ? 'text-green-600 hover:text-green-800' : 'text-gray-400 hover:text-gray-600'}`}
                title={isActive ? "Deactivate User" : "Activate User"}
              >
                {isActive ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
              </button>
            )}
            <button 
              onClick={() => navigate(`/users/department/edit/${row.userId}`)}
              className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
              title="Edit User"
            >
              <Edit2 size={18} />
            </button>
            <button className="p-1 text-red-600 hover:text-red-800 transition-colors">
              <Trash2 size={18} />
            </button>
          </div>
        );
      },
    },
  ], [filtersData]);

  return (
    <UserManagementPageLayout title={`Manage ${pageTitle}`} isLoading={isLoading}>
      <Table
        columns={columns}
        data={data}
        title={pageTitle}
        emptyMessage={`No ${pageTitle.toLowerCase()} found.`}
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
