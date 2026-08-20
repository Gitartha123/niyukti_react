import React, {  useMemo } from "react";
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getManageQualificationData } from "../../../api/managedataApi";
import type { ManageQualificationData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ManageQualification: React.FC = () => {
  const navigate = useNavigate();
  const { tableProps, apiParams, setPage } = useServerTable(10, 'q_id', 'desc');

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['manage-qualification', apiParams],
    queryFn: () => getManageQualificationData(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  const columns: Column<ManageQualificationData>[] = useMemo(() => [
    { header: "Qualification ID", accessorKey: "q_id", sortable: true },
    { header: "Qualification Name", accessorKey: "q_name", sortable: true },
    { header: "Qualification Display Name", accessorKey: "q_displayname", sortable: true },
    {
      header: "Action",
      cell: (item) => {
        return (
          <div className="flex items-center gap-2">
            <Button 
              onClick={() => console.log('Edit', item.q_id)}
              className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              Edit
            </Button>
            <Button 
              onClick={() => console.log('Delete', item.q_id)}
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
      title="Manage Qualification Name" 
      isLoading={isLoading}
    >
      {isError ? (
        <div className="p-4 text-center text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
          Failed to load qualification data. Please try again.
        </div>
      ) : (
        <Table
          columns={columns}
          data={data}
          title="Qualifications"
          emptyMessage="No qualifications found."
          {...tableProps}
          pagination={meta ? {
            currentPage: meta.currentPage,
            totalPages: meta.totalPages,
            totalItems: meta.totalItems,
            itemsPerPage: meta.itemsPerPage,
            onPageChange: (newPage) => setPage(newPage)
          } : undefined}
          actionButton={
            <Button className="flex items-center gap-2" onClick={() => navigate('/master-data/qualifications/add')}>
              <Plus className="w-4 h-4" />
              <span>Add new qualifications</span>
            </Button>
          }
        />
      )}
    </MasterdataPageLayout>
  );
};

export default ManageQualification;
