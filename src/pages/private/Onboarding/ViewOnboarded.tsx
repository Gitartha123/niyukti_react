import React, { useEffect, useState, useMemo } from "react";
import Table from "../../../components/Table/Table";
import TableLoader from "../../../components/Common/TableLoader";
import type { Column } from "../../../types/Table";
import { getViewOnboardedData } from "../../../api/onboardingApi";
import type { ViewOnboardedData } from "../../../types/onboarding";
import { RefreshCw, Plus } from "lucide-react";
import Button from "../../../components/Button/Button";

const ViewOnboarded: React.FC = () => {
  const [data, setData] = useState<ViewOnboardedData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await getViewOnboardedData();
        setData(result);
      } catch (error) {
        console.error("Failed to fetch view onboarded data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const columns: Column<ViewOnboardedData>[] = useMemo(() => [
    { header: "Sl. No.", accessorKey: "slno" },
    { header: "Office ID", accessorKey: "officeId" },
    { header: "Office Name", accessorKey: "officeName" },
    { header: "Office Code", accessorKey: "officeCode" },
    { header: "Address", accessorKey: "officeAddress" },
    { header: "District", accessorKey: "districtName" },
    { 
      header: "Status", 
      accessorKey: "enabled",
      cell: (item) => (
        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
          item.enabled === 1 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
        }`}>
          {item.enabled === 1 ? 'Enabled' : 'Disabled'}
        </span>
      )
    },
    { header: "Email", accessorKey: "officeEmail" },
    { header: "Admin", accessorKey: "officeAdmin" },
    {
      header: "Action",
      cell: () => (
        <Button 
          onClick={() => console.log('Reset Password Clicked')}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500/50 transition-colors shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset Password
        </Button>
      ),
    },
  ], []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">View Onboarded</h1>
      </div>

      {isLoading ? (
        <TableLoader />
      ) : (
        <Table
          columns={columns}
          data={data}
          title="Onboarded Offices"
          emptyMessage="No onboarded offices found."
          actionButton={
            <Button 
              className="flex items-center gap-2" 
              onClick={() => console.log('Create New Office clicked')} 
            >
              <Plus className="w-4 h-4" />
              <span>Create New Office</span>
            </Button>
          }
        />
      )}
    </div>
  );
};

export default ViewOnboarded;
