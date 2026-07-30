import React, { useEffect, useState, useMemo } from "react";
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import type { Column } from "../../../types/Table";
import { getManageDocumentData } from "../../../api/managedataApi";
import type { ManageDocumentData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";

const Managedocuments: React.FC = () => {
  const [data, setData] = useState<ManageDocumentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getManageDocumentData();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch document data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const columns: Column<ManageDocumentData>[] = useMemo(() => [
    { header: "Sl. No.", accessorKey: "slno" },
    { header: "Document Name", accessorKey: "documentName" },
    { header: "Document Display Name", accessorKey: "documentDisplayName" },
    {
      header: "Action",
      accessorKey: "slno",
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
      title="Manage Document Name" 
      isLoading={isLoading}
    >
      <Table
        columns={columns}
        data={data}
        title="Documents"
        emptyMessage="No documents found."
        actionButton={
          <Button className="flex items-center gap-2" onClick={() => console.log('Add new document clicked')}>
            <Plus className="w-4 h-4" />
            <span>Add new document</span>
          </Button>
        }
      />
    </MasterdataPageLayout>
  );
};

export default Managedocuments;
