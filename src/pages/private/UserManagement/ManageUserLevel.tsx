import React, { useState, useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import Table from "../../../components/Table/Table";
import UserManagementPageLayout from "../../../components/DashboardModules/UserManagement/UserManagementPageLayout";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getManageUserLevelData, getManageUserLevelFilters } from "../../../api/userManagementApi";
import type { ManageUserLevelData } from "../../../types/userManagement";
import Button from "../../../components/Button/Button";
import { Edit2, Trash2 } from "lucide-react";

const ManageUserLevel: React.FC = () => {
  const navigate = useNavigate();
  const { tableProps, apiParams, setPage } = useServerTable(10, 'levelId', 'desc');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ["manageUserLevel", apiParams],
    queryFn: () => getManageUserLevelData(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  if (isError) {
    console.error("Failed to fetch user level data");
  }

  const { data: filtersData, isFetching: isFilterLoading } = useQuery({
    queryKey: ["manageUserLevelFilters"],
    queryFn: getManageUserLevelFilters,
    enabled: isFilterOpen,
  });

  const columns = useMemo<Column<ManageUserLevelData>[]>(() => [
    {
      header: "Sl No",
      accessorKey: "slno",
      className: "w-20 text-center text-gray-500 dark:text-gray-400 font-medium",
    },
    {
      header: "Level Id",
      accessorKey: "levelId",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true
    },
    {
      header: "Level Name",
      accessorKey: "levelName",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.levelNames?.map((l: string) => ({ label: l, value: l })) || []
    },
    {
      header: "Action",
      accessorKey: "slno",
      className: "w-48 text-center",
      cell: (item) => {
        return (
          <div className="flex justify-center space-x-2">
            <button 
              onClick={() => navigate(`/users/levels/edit/${item.levelId}`, { state: item })}
              className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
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
    <UserManagementPageLayout title="Manage User Levels" isLoading={isLoading}>
      <Table
        columns={columns}
        data={data}
        title="User Levels"
        emptyMessage="No user levels found."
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
          <Button className="flex items-center gap-2" onClick={() => navigate('/users/levels/add')}>
            <Plus className="w-4 h-4" />
            <span>Add new user level</span>
          </Button>
        }
      />
    </UserManagementPageLayout>
  );
};

export default ManageUserLevel;
