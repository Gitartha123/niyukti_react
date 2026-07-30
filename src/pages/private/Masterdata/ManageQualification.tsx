import React, { useEffect, useState, useMemo } from "react";
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import type { Column } from "../../../types/Table";
import { getManageQualificationData } from "../../../api/managedataApi";
import type { ManageQualificationData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";

const ManageQualification: React.FC = () => {
  const [data, setData] = useState<ManageQualificationData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getManageQualificationData();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch qualification data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const columns: Column<ManageQualificationData>[] = useMemo(() => [
    { header: "Qualification ID", accessorKey: "qualificationId" },
    { header: "Qualification Name", accessorKey: "qualificationName" },
    { header: "Qualification Display Name", accessorKey: "qualificationDisplayName" },
    {
      header: "Action",
      accessorKey: "qualificationId",
      cell: (item) => {
        return (
          <div className="flex items-center gap-2">
            <Button 
              onClick={() => console.log('Edit', item.qualificationId)}
              className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              Edit
            </Button>
            <Button 
              onClick={() => console.log('Delete', item.qualificationId)}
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
      <Table
        columns={columns}
        data={data}
        title="Qualifications"
        emptyMessage="No qualifications found."
        actionButton={
          <Button className="flex items-center gap-2" onClick={() => console.log('Add new qualifications clicked')}>
            <Plus className="w-4 h-4" />
            <span>Add new qualifications</span>
          </Button>
        }
      />
    </MasterdataPageLayout>
  );
};

export default ManageQualification;
