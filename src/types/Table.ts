import type { ReactNode } from "react";

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T, index: number) => ReactNode;
  className?: string;
  sortable?: boolean;
  filterable?: boolean;
  filterType?: "checkbox" | "date-range";
  filterOptions?: { label: string, value: string }[];
}

export interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  title?: string;
  emptyMessage?: string;
  actionButton?: ReactNode;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    onPageChange: (page: number) => void;
  };
  searchTerm?: string;
  onSearch?: (term: string) => void;
  sortBy?: keyof T | string;
  sortDirection?: "asc" | "desc";
  onSort?: (column?: keyof T | string) => void;
  onFilterClick?: () => void;
  isFilterLoading?: boolean;
  filters?: Record<string, any>;
  onFilterChange?: (filters: Record<string, any>) => void;
}
