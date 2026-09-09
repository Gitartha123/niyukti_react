import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import { Edit2, Trash2 } from "lucide-react";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getManageRejectionGroundData } from "../../../api/managedataApi";
import type { ManageRejectionGroundData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ManageRejectionGround: React.FC = () => {
  const navigate = useNavigate();
  const { tableProps, apiParams, setPage } = useServerTable(10, 'id', 'desc');
  const office_id = useSelector((state: any) => state.auth.user?.office_id);

  const extendedApiParams = { ...apiParams, office_id };

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['manage-rejection-ground', extendedApiParams],
    queryFn: () => getManageRejectionGroundData(extendedApiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  const columns = useMemo<Column<ManageRejectionGroundData>[]>(() => [
    {
      header: "Sl No",
      accessorKey: "slno",
      className: "w-20 text-center text-gray-500 dark:text-gray-400 font-medium",
      sortable: true
    },
    {
      header: "Post Code",
      accessorKey: "postCode",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true
    },
    {
      header: "Ground Id",
      accessorKey: "groundId",
      className: "font-medium text-gray-900 dark:text-white",
      sortable: true
    },
    {
      header: "Rejection Ground Action",
      accessorKey: "rejectionGroundAction",
      className: "text-gray-600 dark:text-gray-300",
      sortable: true
    },
    {
      header: "Action",
      className: "w-32 text-center",
      cell: (item) => {
        return (
          <div className="flex justify-center space-x-2">
            <button 
              onClick={() => navigate(`/master-data/rejection/edit/${item.slno}`, { state: item })}
              className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
            >
              <Edit2 size={18} />
            </button>
          </div>
        );
      },
    },
  ], []);

  return (
    <MasterdataPageLayout 
      title="Manage Rejection Ground" 
      isLoading={isLoading}
    >
      {isError ? (
        <div className="p-4 text-center text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
          Failed to load rejection ground data. Please try again.
        </div>
      ) : (
        <Table
          columns={columns}
          data={data}
          title="Rejection Grounds"
          emptyMessage="No rejection grounds found."
          {...tableProps}
          pagination={meta ? {
            currentPage: meta.currentPage,
            totalPages: meta.totalPages,
            totalItems: meta.totalItems,
            itemsPerPage: meta.itemsPerPage,
            onPageChange: (newPage) => setPage(newPage)
          } : undefined}
          actionButton={
            <Button className="flex items-center gap-2" onClick={() => navigate('/master-data/rejection/add')}>
              <Plus className="w-4 h-4" />
              <span>Add new rejection ground</span>
            </Button>
          }
        />
      )}
    </MasterdataPageLayout>
  );
};

export default ManageRejectionGround;
