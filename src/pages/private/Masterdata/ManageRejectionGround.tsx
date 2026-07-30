import React, { useEffect, useState, useMemo } from "react";
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import type { Column } from "../../../types/Table";
import { getManageRejectionGroundData } from "../../../api/managedataApi";
import type { ManageRejectionGroundData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";

const ManageRejectionGround: React.FC = () => {
  const [data, setData] = useState<ManageRejectionGroundData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getManageRejectionGroundData();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch rejection ground data", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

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
      accessorKey: "slno", // Using slno as ID for action, can be changed
      className: "w-32 text-center",
      cell: () => {
        return (
          <div className="flex justify-center space-x-2">
            <Button 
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
      <Table
        columns={columns}
        data={data}
        title="Rejection Grounds"
        emptyMessage="No rejection grounds found."
        actionButton={
          <Button className="flex items-center gap-2" onClick={() => console.log('Add new rejection ground clicked')}>
            <Plus className="w-4 h-4" />
            <span>Add new rejection ground</span>
          </Button>
        }
      />
    </MasterdataPageLayout>
  );
};

export default ManageRejectionGround;
