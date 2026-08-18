import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useServerTable } from "../../../hooks/useServerTable";
import Table from "../../../components/Table/Table";
import AuthorizationMatrixPageLayout from "../../../components/DashboardModules/AuthorizationMatrix/AuthorizationMatrixPageLayout";
import type { Column } from "../../../types/Table";
import { getManageUrlsData, getControllers } from "../../../api/authorizationMatrixApi";
import type { ManageUrlsData } from "../../../types/authorizationMatrix";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";

const ManageUrls: React.FC = () => {
  const navigate = useNavigate();
  const { tableProps, apiParams, setPage } = useServerTable(10);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ["manageUrls", apiParams],
    queryFn: () => getManageUrlsData(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  if (isError) {
    console.error("Failed to fetch urls data");
  }

  const { data: controllers, isFetching: isFilterLoading } = useQuery({
    queryKey: ["controllers"],
    queryFn: getControllers,
    enabled: isFilterOpen,
  });

  const controllerFilterOptions = useMemo(() => {
    if (!controllers) return [];
    return controllers.map(c => ({ label: c, value: c }));
  }, [controllers]);

  const columns = useMemo<Column<ManageUrlsData>[]>(() => [
    {
      header: "ID",
      accessorKey: "id",
      className: "w-16 text-center text-gray-500 dark:text-gray-400 font-medium",
      sortable: true,
    },
    {
      header: "Controller Name",
      accessorKey: "controller_name",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true,
      filterable: true,
      filterOptions: controllerFilterOptions,
    },
    {
      header: "Controller Description",
      accessorKey: "controller_desc",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true,
    },
    {
      header: "Function Name",
      accessorKey: "function_name",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true,
    },
    {
      header: "Function Description",
      accessorKey: "function_desc",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true,
    },
    {
      header: "Action",
      accessorKey: "id",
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
  ], [controllerFilterOptions]);

  return (
    <AuthorizationMatrixPageLayout 
      title="Manage URLs" 
      isLoading={isLoading}
    >
      <Table
        columns={columns}
        data={data}
        title="URLs List"
        emptyMessage="No URLs found."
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
          <Button className="flex items-center gap-2" onClick={() => navigate('/auth-matrix/urls/add')}>
            <Plus className="w-4 h-4" />
            <span>Add new user level url</span>
          </Button>
        }
      />
    </AuthorizationMatrixPageLayout>
  );
};

export default ManageUrls;
