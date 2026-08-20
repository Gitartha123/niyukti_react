import React, { useMemo } from "react";
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getManageReservationCategoryData } from "../../../api/managedataApi";
import type { ManageReservationCategoryData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ManageReservationCategory: React.FC = () => {
  const navigate = useNavigate();
  const { tableProps, apiParams, setPage } = useServerTable(10, 'slno', 'asc');

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['manage-reservation', apiParams],
    queryFn: () => getManageReservationCategoryData(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  const columns: Column<ManageReservationCategoryData>[] = useMemo(() => [
    { header: "Sl. No.", accessorKey: "slno", sortable: true },
    { header: "Category", accessorKey: "category", sortable: true },
    {
      header: "Action",
      cell: (item) => {
        return (
          <div className="flex items-center gap-2">
            <Button 
              onClick={() => console.log('Edit', item.slno)}
              className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              Edit
            </Button>
            <Button 
              onClick={() => console.log('Delete', item.slno)}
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
    <MasterdataPageLayout 
      title="Manage Reservation Category" 
      isLoading={isLoading}
    >
      {isError ? (
        <div className="p-4 text-center text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
          Failed to load reservation category data. Please try again.
        </div>
      ) : (
        <Table
          columns={columns}
          data={data}
          title="Reservation Categories"
          emptyMessage="No reservation categories found."
          {...tableProps}
          pagination={meta ? {
            currentPage: meta.currentPage,
            totalPages: meta.totalPages,
            totalItems: meta.totalItems,
            itemsPerPage: meta.itemsPerPage,
            onPageChange: (newPage) => setPage(newPage)
          } : undefined}
          actionButton={
            <Button className="flex items-center gap-2" onClick={() => navigate('/master-data/reservation/add')}>
              <Plus className="w-4 h-4" />
              <span>Add new reservation category</span>
            </Button>
          }
        />
      )}
    </MasterdataPageLayout>
  );
};

export default ManageReservationCategory;
