import React, { useEffect, useState, useMemo } from "react";
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import type { Column } from "../../../types/Table";
import { getManageReservationCategoryData } from "../../../api/managedataApi";
import type { ManageReservationCategoryData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";

const ManageReservationCategory: React.FC = () => {
  const [data, setData] = useState<ManageReservationCategoryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getManageReservationCategoryData();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch reservation category data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const columns: Column<ManageReservationCategoryData>[] = useMemo(() => [
    { header: "Sl. No.", accessorKey: "slno" },
    { header: "Category", accessorKey: "category" },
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
      title="Manage Reservation Category" 
      isLoading={isLoading}
    >
      <Table
        columns={columns}
        data={data}
        title="Reservation Categories"
        emptyMessage="No reservation categories found."
        actionButton={
          <Button className="flex items-center gap-2" onClick={() => console.log('Add new reservation category clicked')}>
            <Plus className="w-4 h-4" />
            <span>Add new reservation category</span>
          </Button>
        }
      />
    </MasterdataPageLayout>
  );
};

export default ManageReservationCategory;
