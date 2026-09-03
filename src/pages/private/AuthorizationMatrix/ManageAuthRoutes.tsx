import React, { useMemo } from "react";
import { useQuery, keepPreviousData, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import Table from "../../../components/Table/Table";
import AuthorizationMatrixPageLayout from "../../../components/DashboardModules/AuthorizationMatrix/AuthorizationMatrixPageLayout";
import type { Column } from "../../../types/Table";
import { getAuthRoutes, deleteAuthRoute } from "../../../api/authorizationMatrixApi";
import type { AuthRoute } from "../../../types/authorizationMatrix";
import Button from "../../../components/Button/Button";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { useServerTable } from "../../../hooks/useServerTable";
import { confirmAction } from "../../../utils/toastUtils";
import { useDispatch } from "react-redux";
import { fetchUserMenu } from "../../../redux/slices/menuSlice";
import { fetchCurrentUser } from "../../../redux/slices/authSlice";
import { type AppDispatch } from "../../../redux/store";

const ManageAuthRoutes: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { tableProps, apiParams, setPage } = useServerTable(10, 'id', 'desc');

  const { data: queryResult, isLoading } = useQuery({
    queryKey: ["authRoutes", apiParams],
    queryFn: () => getAuthRoutes(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  const deleteMutation = useMutation({
    mutationFn: deleteAuthRoute,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["authRoutes"] });
      dispatch(fetchUserMenu());
      dispatch(fetchCurrentUser());
    }
  });

  const handleDelete = (id: number) => {
    confirmAction("Are you sure you want to delete this route?", () => {
      deleteMutation.mutate(id);
    });
  };

  const columns = useMemo<Column<AuthRoute>[]>(() => [
    {
      header: "ID",
      accessorKey: "id",
      className: "w-16 text-center text-gray-500 font-medium",
      sortable: true,
    },
    {
      header: "Route Path",
      accessorKey: "route_path",
      className: "font-mono text-sm text-gray-900 dark:text-white",
      sortable: true,
    },
    {
      header: "Description",
      accessorKey: "description",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true,
    },
    {
      header: "Requires Auth",
      accessorKey: "requires_auth",
      className: "text-center",
      filterable: true,
      filterOptions: [
        { label: "Yes", value: "1" },
        { label: "No", value: "0" }
      ],
      cell: (row) => (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${row.requires_auth ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {row.requires_auth ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      header: "Action",
      accessorKey: "id",
      className: "w-32 text-center",
      cell: (row) => (
        <div className="flex justify-center space-x-2">
          <button onClick={() => navigate(`/auth-matrix/routes/edit/${row.id}`)} className="p-1 text-blue-600 hover:text-blue-800 transition-colors">
            <Edit2 size={18} />
          </button>
          <button onClick={() => handleDelete(row.id)} className="p-1 text-red-600 hover:text-red-800 transition-colors">
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ], [navigate]);

  return (
    <AuthorizationMatrixPageLayout title="Manage Protected Routes" isLoading={isLoading}>
      <Table
        columns={columns}
        data={data}
        title="Protected Standalone Routes List"
        emptyMessage="No routes found."
        {...tableProps}
        pagination={meta ? {
          currentPage: meta.currentPage,
          itemsPerPage: meta.itemsPerPage,
          totalItems: meta.totalItems,
          totalPages: meta.totalPages,
          onPageChange: (newPage) => setPage(newPage)
        } : undefined}
        actionButton={
          <Button className="flex items-center gap-2" onClick={() => navigate('/auth-matrix/routes/add')}>
            <Plus className="w-4 h-4" />
            <span>Add Route</span>
          </Button>
        }
      />
    </AuthorizationMatrixPageLayout>
  );
};

export default ManageAuthRoutes;
