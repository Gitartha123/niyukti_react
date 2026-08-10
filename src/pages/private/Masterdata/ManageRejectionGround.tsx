import React, { useState, useMemo } from "react";
import { useQuery } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import type { Column } from "../../../types/Table";
import { getManageRejectionGroundData } from "../../../api/managedataApi";
import type { ManageRejectionGroundData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";

const ManageRejectionGround: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['manage-rejection-ground', currentPage, limit],
    queryFn: () => getManageRejectionGroundData({ page: currentPage, limit }),
  });

  const data = queryResult?.data || [];
  const totalItems = queryResult?.meta?.totalItems || data.length;

  const columns = useMemo<Column<ManageRejectionGroundData>[]>(() => [
    {
      header: "Sl No",
      accessorKey: "slno",
      className: "w-20 text-center text-gray-500 dark:text-gray-400 font-medium",
    },
    {
      header: "Post Code",
      accessorKey: "postCode",
      className: "font-medium text-gray-900 dark:text-white",
    },
    {
      header: "Ground Id",
      accessorKey: "groundId",
      className: "font-medium text-gray-900 dark:text-white",
    },
    {
      header: "Rejection Ground Action",
      accessorKey: "rejectionGroundAction",
      className: "text-gray-600 dark:text-gray-300",
    },
    {
      header: "Action",
      className: "w-32 text-center",
      cell: (item) => {
        return (
          <div className="flex justify-center space-x-2">
            <Button 
              onClick={() => console.log('Edit', item.slno)}
              className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              Edit
            </Button>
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
          pagination={{
            currentPage,
            totalPages: Math.max(1, Math.ceil(totalItems / limit)),
            totalItems,
            itemsPerPage: limit,
            onPageChange: (page) => setCurrentPage(page),
          }}
          actionButton={
            <Button className="flex items-center gap-2" onClick={() => console.log('Add new rejection ground clicked')}>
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
