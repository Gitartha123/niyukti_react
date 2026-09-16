import React, { useMemo } from "react";
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { useNavigate } from "react-router-dom";
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import { Edit2, Trash2 } from "lucide-react";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getManageDocumentData } from "../../../api/managedataApi";
import type { ManageDocumentData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";

const Managedocuments: React.FC = () => {
  const navigate = useNavigate();
  const { tableProps, apiParams, setPage } = useServerTable(10, 'slno', 'desc');

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['manage-documents', apiParams],
    queryFn: () => getManageDocumentData(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  const columns: Column<ManageDocumentData>[] = useMemo(() => [
    { header: "Sl. No.", accessorKey: "slno", sortable: true },
    { header: "Document Name", accessorKey: "documentName", sortable: true },
    { header: "Document Display Name", accessorKey: "documentDisplayName", sortable: true },
    {
      header: "Action",
      cell: (item) => {
        return (
          <div className="flex items-center justify-center gap-2">
            <button 
              onClick={() => navigate(`/master-data/documents/edit/${item.slno}`, { state: item })}
              className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
            >
              <Edit2 size={18} />
            </button>
            <button 
              onClick={() => console.log('Delete', item.slno)}
              className="p-1 text-red-600 hover:text-red-800 transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </div>
        );
      },
    },
  ], []);

  return (
    <MasterdataPageLayout 
      title="Manage Document Name" 
      isLoading={isLoading}
    >
      {isError ? (
        <div className="p-4 text-center text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
          Failed to load document data. Please try again.
        </div>
      ) : (
        <Table
          columns={columns}
          data={data}
          title="Documents"
          emptyMessage="No documents found."
          {...tableProps}
          pagination={meta ? {
            currentPage: meta.currentPage,
            totalPages: meta.totalPages,
            totalItems: meta.totalItems,
            itemsPerPage: meta.itemsPerPage,
            onPageChange: (newPage) => setPage(newPage)
          } : undefined}
          actionButton={
            <Button className="flex items-center gap-2" onClick={() => navigate('/master-data/documents/add')}>
              <Plus className="w-4 h-4" />
              <span>Add new document</span>
            </Button>
          }
        />
      )}
    </MasterdataPageLayout>
  );
};

export default Managedocuments;
