import React, { useState, useMemo } from "react";
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import Table from "../../../components/Table/Table";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getManageAppInputFieldData, getManageAppInputFieldFilters } from "../../../api/managedataApi";
import type { ManageAppInputFieldData } from "../../../types/managedata";
import Button from "../../../components/Button/Button";

const ManageAppInputField: React.FC = () => {
  const { tableProps, apiParams, setPage } = useServerTable(10, 'slno', 'asc');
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
          <Button 
            onClick={() => console.log('Edit', item.slno)}
            className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            Edit
          </Button>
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
