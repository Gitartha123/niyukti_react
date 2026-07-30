import React, { useEffect, useState, useMemo } from "react";
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import type { Column } from "../../../types/Table";
import { getManageAppInputFieldData } from "../../../api/managedataApi";
import type { ManageAppInputFieldData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";

const ManageAppInputField: React.FC = () => {
  const [data, setData] = useState<ManageAppInputFieldData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getManageAppInputFieldData();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch application input field data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const columns: Column<ManageAppInputFieldData>[] = useMemo(() => [
    { header: "Sl. No.", accessorKey: "slno" },
    { header: "Field Name", accessorKey: "fieldName" },
    { header: "Field Type", accessorKey: "fieldType" },
    { header: "Field Label", accessorKey: "fieldLabel" },
    { header: "Field Length", accessorKey: "fieldLength" },
    {
      header: "Action",
      accessorKey: "action",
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
      <Table
        columns={columns}
        data={data}
        title="Application Input Fields"
        emptyMessage="No data found."
      />
    </MasterdataPageLayout>
  );
};

export default ManageAppInputField;
