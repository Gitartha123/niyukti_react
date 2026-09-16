import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import { Edit2} from "lucide-react";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getManageAppInputFieldData, getManageAppInputFieldFilters } from "../../../api/managedataApi";
import type { ManageAppInputFieldData } from "../../../types/managedata";


const ManageAppInputField: React.FC = () => {
  const navigate = useNavigate();
  const { tableProps, apiParams, setPage } = useServerTable(10, 'slno', 'desc');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['manage-app-input', apiParams],
    queryFn: () => getManageAppInputFieldData(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  const { data: filtersData, isFetching: isFilterLoading } = useQuery({
    queryKey: ["manageAppInputFieldFilters"],
    queryFn: getManageAppInputFieldFilters,
    enabled: isFilterOpen,
  });

  const columns: Column<ManageAppInputFieldData>[] = useMemo(() => [
    { header: "Sl. No.", accessorKey: "slno", sortable: true },
    { header: "Field Name", accessorKey: "fieldname", sortable: true },
    { 
      header: "Field Type", 
      accessorKey: "fieldtype", 
      sortable: true,
      filterable: true,
      filterOptions: filtersData?.fieldTypes?.map((f: string) => ({ label: f, value: f })) || []
    },
    { header: "Field Label", accessorKey: "fieldlabel", sortable: true },
    { header: "Field Length", accessorKey: "fieldlength", sortable: true },
    {
      header: "Action",
      cell: (item) => {
        return (
          <div className="flex justify-center space-x-2">
            <button 
              onClick={() => navigate(`/master-data/edit-input/edit/${item.slno}`, { state: item })}
              className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
            >
              <Edit2 size={18} />
            </button>
          </div>
        );
      },
    },
  ], [filtersData]);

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
          {...tableProps}
          onFilterClick={() => setIsFilterOpen(true)}
          isFilterLoading={isFilterLoading}
          pagination={meta ? {
            currentPage: meta.currentPage,
            totalPages: meta.totalPages,
            totalItems: meta.totalItems,
            itemsPerPage: meta.itemsPerPage,
            onPageChange: (newPage) => setPage(newPage)
          } : undefined}
        />
      )}
    </MasterdataPageLayout>
  );
};

export default ManageAppInputField;
