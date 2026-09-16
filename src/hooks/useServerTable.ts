import { useState, useCallback, useMemo } from 'react';
import { useDebounce } from './useDebounce';

export interface ServerTableParams {
  page: number;
  limit: number;
  search: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters: string;
}

export function useServerTable(
  initialLimit = 10,
  initialSortBy?: string,
  initialSortOrder: 'asc' | 'desc' = 'desc'
) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(initialLimit);

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 500);

  const [sortBy, setSortBy] = useState<string | undefined>(initialSortBy);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(initialSortOrder);

  const [filters, setFilters] = useState<Record<string, any>>({});

  const onSearchChange = useCallback((term: string) => {
    setSearchInput(term);
    setPage(1);
  }, []);

  const onSort = useCallback((column?: string) => {
    if (column) {
      setSortBy(column);
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    }
    setPage(1);
  }, []);

  const onFilterChange = useCallback((newFilters: Record<string, any>) => {
    setFilters(newFilters);
    setPage(1);
  }, []);

  const apiParams: ServerTableParams = useMemo(() => ({
    page,
    limit,
    search: debouncedSearch,
    sortBy,
    sortOrder,
    filters: JSON.stringify(filters)
  }), [page, limit, debouncedSearch, sortBy, sortOrder, filters]);

  return {
    tableProps: {
      searchTerm: searchInput,
      onSearch: onSearchChange,
      sortBy,
      sortDirection: sortOrder,
      onSort,
      filters,
      onFilterChange,
    },
    apiParams,
    setPage,
    setLimit,
    onFilterChange
  };
}
