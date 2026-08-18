import { useState, useRef, useEffect } from "react";
import { Filter, Loader2 } from "lucide-react";
import type { Column } from "../../types/Table";

interface FilterCardTableProps<T> {
  columns: Column<T>[];
  filters?: Record<string, any>;
  onFilterChange?: (filters: Record<string, any>) => void;
  onFilterClick?: () => void;
  isLoading?: boolean;
}

export function FilterCardTable<T>({
  columns,
  filters,
  onFilterChange,
  onFilterClick,
  isLoading
}: FilterCardTableProps<T>) {
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [localFilters, setLocalFilters] = useState<Record<string, any>>(filters || {});
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowFilterDropdown(false);
      }
    }

    if (showFilterDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showFilterDropdown]);

  const filterableColumns = columns.filter(c => c.filterable && c.accessorKey);

  const handleFilterClick = () => {
    if (filterableColumns.length > 0) {
      if (!showFilterDropdown) {
        setLocalFilters(filters || {});
        onFilterClick?.();
      }
      setShowFilterDropdown(!showFilterDropdown);
    } else {
      onFilterClick?.();
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={handleFilterClick}
        className="flex items-center gap-2 px-3 py-1.5 h-9 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-sm text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm"
      >
        <Filter className="h-4 w-4 text-gray-500 dark:text-slate-400" />
        <span className="hidden sm:inline">Filter</span>
        {filters && Object.keys(filters).length > 0 && (
          <span className="ml-1 px-1.5 py-0.5 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-bold">
            {Object.keys(filters).length}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {showFilterDropdown && filterableColumns.length > 0 && (
        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-xl z-20 py-2 px-3">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 pb-2 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span>Filter Options</span>
              {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />}
            </div>
            <button 
              onClick={() => { 
                setLocalFilters({}); 
                onFilterChange?.({}); 
                setShowFilterDropdown(false); 
              }} 
              className="text-indigo-600 hover:text-indigo-700"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-col gap-3 max-h-64 overflow-y-auto p-1">
            {filterableColumns.map(col => (
              <div key={col.accessorKey as string} className="flex flex-col gap-2">
                <label className="text-xs font-bold text-gray-700 dark:text-slate-300">
                  {col.header}
                </label>
                {col.filterType === 'date-range' ? (
                  <div className="flex flex-col gap-2">
                    <select
                      value={localFilters?.[col.accessorKey as string]?.preset || ''}
                      onChange={(e) => {
                        const newLocal = { ...localFilters };
                        if (e.target.value) {
                          newLocal[col.accessorKey as string] = { preset: e.target.value };
                        } else {
                          delete newLocal[col.accessorKey as string];
                        }
                        setLocalFilters(newLocal);
                      }}
                      className="w-full px-2 py-1 h-8 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 text-gray-800 dark:text-slate-200"
                    >
                      <option value="">Any Time</option>
                      {col.filterOptions?.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    {localFilters?.[col.accessorKey as string]?.preset === 'date_range' && (
                      <div className="flex gap-2 items-center">
                        <input 
                          type="date"
                          value={localFilters?.[col.accessorKey as string]?.start || ''}
                          onChange={(e) => {
                            const newLocal = { ...localFilters };
                            newLocal[col.accessorKey as string] = { ...newLocal[col.accessorKey as string], start: e.target.value };
                            setLocalFilters(newLocal);
                          }}
                          className="w-full px-2 py-1 h-8 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                        <span className="text-gray-500 text-xs">-</span>
                        <input 
                          type="date"
                          value={localFilters?.[col.accessorKey as string]?.end || ''}
                          onChange={(e) => {
                            const newLocal = { ...localFilters };
                            newLocal[col.accessorKey as string] = { ...newLocal[col.accessorKey as string], end: e.target.value };
                            setLocalFilters(newLocal);
                          }}
                          className="w-full px-2 py-1 h-8 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    )}
                  </div>
                ) : col.filterOptions ? (
                  <div className="flex flex-col gap-1 max-h-32 overflow-y-auto pl-1">
                    {col.filterOptions.map(opt => {
                      const isChecked = Array.isArray(localFilters[col.accessorKey as string]) 
                        ? localFilters[col.accessorKey as string].includes(opt.value) 
                        : localFilters[col.accessorKey as string] === opt.value;
                      return (
                        <label key={opt.value} className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const newLocal = { ...localFilters };
                              const currentValues = Array.isArray(newLocal[col.accessorKey as string]) 
                                ? [...newLocal[col.accessorKey as string]] 
                                : (newLocal[col.accessorKey as string] ? [newLocal[col.accessorKey as string]] : []);
                                
                              if (e.target.checked) {
                                currentValues.push(opt.value);
                              } else {
                                const idx = currentValues.indexOf(opt.value);
                                if (idx > -1) currentValues.splice(idx, 1);
                              }
                              
                              if (currentValues.length > 0) {
                                newLocal[col.accessorKey as string] = currentValues;
                              } else {
                                delete newLocal[col.accessorKey as string];
                              }
                              setLocalFilters(newLocal);
                            }}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          {opt.label}
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={localFilters?.[col.accessorKey as string] || ''}
                    onChange={(e) => {
                      const newLocal = { ...localFilters };
                      if (e.target.value) {
                        newLocal[col.accessorKey as string] = e.target.value;
                      } else {
                        delete newLocal[col.accessorKey as string];
                      }
                      setLocalFilters(newLocal);
                    }}
                    placeholder={`Filter ${col.header}...`}
                    className="w-full px-2 py-1 h-8 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 text-gray-800 dark:text-slate-200"
                  />
                )}
              </div>
            ))}
          </div>
          
          {/* Apply Button */}
          <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-700 flex justify-end gap-2">
            <button 
              onClick={() => {
                onFilterChange?.(localFilters);
                setShowFilterDropdown(false);
              }}
              className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
