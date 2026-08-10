import React, { useState, useMemo } from "react";
import { useQuery } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import TableLoader from "../../../components/Common/TableLoader";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import type { Column } from "../../../types/Table";
import { getManageAppInputFieldData } from "../../../api/managedataApi";
import type { ManageAppInputFieldData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";

const ManageAppInputField: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['manage-app-input', currentPage, limit],
    queryFn: () => getManageAppInputFieldData({ page: currentPage, limit }),
  });

  const data = queryResult?.data || [];
  const totalItems = queryResult?.meta?.totalItems || data.length;

  const columns: Column<ManageAppInputFieldData>[] = useMemo(() => [
    { header: "Sl. No.", accessorKey: "slno" },
    { header: "Field Name", accessorKey: "fieldname" },
    { header: "Field Type", accessorKey: "fieldtype" },
    { header: "Field Label", accessorKey: "fieldlabel" },
    { header: "Field Length", accessorKey: "fieldlength" },
    {
      header: "Action",
      cell: (item) => {
        return (
          <Button 
            onClick={() => console.log('Edit', item.slno)}
            className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            Edit
          </Button>
        );
      },
    },
  ], []);

  return (
    <MasterdataPageLayout title="Manage Application Input Field" isLoading={isLoading}>
      {isError ? (
        <div className="p-4 text-center text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
          Failed to load application input fields. Please try again.
        </div>
      ) : (
        <Table
          columns={columns}
          data={data}
          title="Application Input Fields"
          emptyMessage="No data found."
          pagination={{
            currentPage,
            totalPages: Math.max(1, Math.ceil(totalItems / limit)),
            totalItems,
            itemsPerPage: limit,
            onPageChange: (page) => setCurrentPage(page),
          }}
        />
      )}
    </MasterdataPageLayout>
  );
};

export default ManageAppInputField;
