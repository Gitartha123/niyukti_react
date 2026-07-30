import React, { useEffect, useState, useMemo } from "react";
import Table from "../../../components/Table/Table";
import AuthorizationMatrixPageLayout from "../../../components/DashboardModules/AuthorizationMatrix/AuthorizationMatrixPageLayout";
import type { Column } from "../../../types/Table";
import { getManageUrlsData } from "../../../api/authorizationMatrixApi";
import type { ManageUrlsData } from "../../../types/authorizationMatrix";
import Button from "../../../components/Button/Button";
import { Plus } from "lucide-react";

const ManageUrls: React.FC = () => {
  const [data, setData] = useState<ManageUrlsData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getManageUrlsData();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch urls data", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const columns = useMemo<Column<ManageUrlsData>[]>(() => [
    {
      header: "Sl No",
      accessorKey: "slno",
      className: "w-16 text-center text-gray-500 dark:text-gray-400 font-medium",
    },
    {
      header: "URL ID",
      accessorKey: "urlId",
      className: "font-medium text-gray-900 dark:text-white",
    },
    {
      header: "Controller Name",
      accessorKey: "controllerName",
      className: "font-medium text-gray-900 dark:text-white",
    },
    {
      header: "Controller Description",
      accessorKey: "controllerDescription",
      className: "text-gray-600 dark:text-gray-300",
    },
    {
      header: "Function Name",
      accessorKey: "functionName",
      className: "font-medium text-gray-900 dark:text-white",
    },
    {
      header: "Function Description",
      accessorKey: "functionDescription",
      className: "text-gray-600 dark:text-gray-300",
    },
    {
      header: "Action",
      accessorKey: "slno",
      className: "w-40 text-center",
      cell: () => {
        return (
          <div className="flex justify-center space-x-2">
            <Button 
              className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              Edit
            </Button>
            <Button 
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
    <AuthorizationMatrixPageLayout 
      title="Manage URLs" 
      isLoading={isLoading}
    >
      <Table
        columns={columns}
        data={data}
        title="URLs List"
        emptyMessage="No URLs found."
        actionButton={
          <Button className="flex items-center gap-2" onClick={() => console.log('Add new user level url clicked')}>
            <Plus className="w-4 h-4" />
            <span>Add new user level url</span>
          </Button>
        }
      />
    </AuthorizationMatrixPageLayout>
  );
};

export default ManageUrls;
