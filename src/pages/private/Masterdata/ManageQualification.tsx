import React, { useState, useMemo } from "react";
import { useQuery } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import type { Column } from "../../../types/Table";
import { getManageQualificationData } from "../../../api/managedataApi";
import type { ManageQualificationData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";

const ManageQualification: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['manage-qualification', currentPage, limit],
    queryFn: () => getManageQualificationData({ page: currentPage, limit }),
  });

  const data = queryResult?.data || [];
  const totalItems = queryResult?.meta?.totalItems || data.length;

  const columns: Column<ManageQualificationData>[] = useMemo(() => [
    { header: "Qualification ID", accessorKey: "q_id" },
    { header: "Qualification Name", accessorKey: "q_name" },
    { header: "Qualification Display Name", accessorKey: "q_displayname" },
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
          pagination={{
            currentPage,
            totalPages: Math.max(1, Math.ceil(totalItems / limit)),
            totalItems,
            itemsPerPage: limit,
            onPageChange: (page) => setCurrentPage(page),
          }}
          actionButton={
            <Button className="flex items-center gap-2" onClick={() => console.log('Add new qualifications clicked')}>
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
