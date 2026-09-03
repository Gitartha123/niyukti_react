import React, { useMemo } from "react";
import { useQuery, keepPreviousData, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import Table from "../../../components/Table/Table";
import AuthorizationMatrixPageLayout from "../../../components/DashboardModules/AuthorizationMatrix/AuthorizationMatrixPageLayout";
import type { Column } from "../../../types/Table";
import { getAuthMenus, getAuthMenuItems, deleteAuthMenuItem } from "../../../api/authorizationMatrixApi";
import type { AuthMenuItem } from "../../../types/authorizationMatrix";
import Button from "../../../components/Button/Button";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { useServerTable } from "../../../hooks/useServerTable";
import { confirmAction } from "../../../utils/toastUtils";
import { useDispatch } from "react-redux";
import { fetchUserMenu } from "../../../redux/slices/menuSlice";
import { type AppDispatch } from "../../../redux/store";

const ManageMenuItems: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  
  const { tableProps, apiParams, setPage } = useServerTable(10, 'id', 'desc');

  const { data: menus = [] } = useQuery({
    queryKey: ["authMenus", "all"],
    queryFn: () => getAuthMenus(), // non-paginated
  });

  const { data: queryResult, isLoading } = useQuery({
    queryKey: ["authMenuItems", apiParams],
    queryFn: () => getAuthMenuItems(undefined, apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  const deleteMutation = useMutation({
    mutationFn: deleteAuthMenuItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["authMenuItems"] });
      dispatch(fetchUserMenu());
    }
  });

  const handleDelete = (id: number) => {
    confirmAction("Are you sure you want to delete this menu item?", () => {
      deleteMutation.mutate(id);
    });
  };

  const columns = useMemo<Column<AuthMenuItem>[]>(() => [
    {
      header: "ID",
      accessorKey: "id",
      className: "w-16 text-center text-gray-500 font-medium",
      sortable: true,
    },
    {
      header: "Parent Menu",
      accessorKey: "menu_id",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true,
      filterable: true,
      filterOptions: menus.data ? menus.data.map((m: any) => ({ label: m.menu_name, value: m.id.toString() })) : (menus as any[]).map((m: any) => ({ label: m.menu_name, value: m.id.toString() })),
      cell: (row) => {
        const menusList = menus.data ? menus.data : menus;
        const parent = menusList.find((m: any) => m.id === row.menu_id);
        return parent ? parent.menu_name : row.menu_id;
      }
    },
    {
      header: "Item Name",
      accessorKey: "item_name",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true,
    },
    {
      header: "Route Path",
      accessorKey: "route_id",
      className: "text-gray-600 dark:text-gray-300 font-mono text-sm",
      sortable: true,
      cell: (row) => row.route?.route_path || "-",
    },
    {
      header: "Icon Name",
      accessorKey: "icon_name",
      className: "font-medium text-gray-500 text-sm text-center",
      cell: (row) => row.icon_name || "-",
    },
    {
      header: "Display Order",
      accessorKey: "display_order",
      className: "text-center text-gray-600 dark:text-gray-300",
      sortable: true,
    },
    {
      header: "Active",
      accessorKey: "is_active",
      className: "text-center",
      filterable: true,
      filterOptions: [
        { label: "Yes", value: "1" },
        { label: "No", value: "0" }
      ],
      cell: (row) => (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${row.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {row.is_active ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      header: "Action",
      accessorKey: "id",
      className: "w-32 text-center",
      cell: (row) => (
        <div className="flex justify-center space-x-2">
          <button onClick={() => navigate(`/auth-matrix/menu-items/edit/${row.id}`)} className="p-1 text-blue-600 hover:text-blue-800 transition-colors">
            <Edit2 size={18} />
          </button>
          <button onClick={() => handleDelete(row.id)} className="p-1 text-red-600 hover:text-red-800 transition-colors">
            <Trash2 size={18} />
          </button>
        </div>
      ),
    },
  ], [menus, navigate]);

  return (
    <AuthorizationMatrixPageLayout title="Manage Menu Items" isLoading={isLoading}>
      <Table
        columns={columns}
        data={data}
        title="Menu Items List"
        emptyMessage="No menu items found."
        {...tableProps}
        pagination={meta ? {
          currentPage: meta.currentPage,
          itemsPerPage: meta.itemsPerPage,
          totalItems: meta.totalItems,
          totalPages: meta.totalPages,
          onPageChange: (newPage) => setPage(newPage)
        } : undefined}
        actionButton={
          <Button className="flex items-center gap-2" onClick={() => navigate('/auth-matrix/menu-items/add')}>
            <Plus className="w-4 h-4" />
            <span>Add Item</span>
          </Button>
        }
      />
    </AuthorizationMatrixPageLayout>
  );
};

export default ManageMenuItems;
