import { useState, useRef, useEffect, useMemo } from "react";
import { Filter, Loader2 } from "lucide-react";
import type { Column } from "../../types/Table";

const COLOR_PALETTES = [
  { bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800', ring: 'ring-blue-500/50' },
  { bg: 'bg-emerald-100 dark:bg-emerald-900/40', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800', ring: 'ring-emerald-500/50' },
  { bg: 'bg-amber-100 dark:bg-amber-900/40', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800', ring: 'ring-amber-500/50' },
  { bg: 'bg-rose-100 dark:bg-rose-900/40', text: 'text-rose-700 dark:text-rose-300', border: 'border-rose-200 dark:border-rose-800', ring: 'ring-rose-500/50' },
  { bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800', ring: 'ring-purple-500/50' },
  { bg: 'bg-cyan-100 dark:bg-cyan-900/40', text: 'text-cyan-700 dark:text-cyan-300', border: 'border-cyan-200 dark:border-cyan-800', ring: 'ring-cyan-500/50' },
  { bg: 'bg-fuchsia-100 dark:bg-fuchsia-900/40', text: 'text-fuchsia-700 dark:text-fuchsia-300', border: 'border-fuchsia-200 dark:border-fuchsia-800', ring: 'ring-fuchsia-500/50' },
  { bg: 'bg-teal-100 dark:bg-teal-900/40', text: 'text-teal-700 dark:text-teal-300', border: 'border-teal-200 dark:border-teal-800', ring: 'ring-teal-500/50' }
];

const getColorForValue = (value: string) => {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = value.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLOR_PALETTES[Math.abs(hash) % COLOR_PALETTES.length];
};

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

  const filterableColumns = useMemo(() => {
    return columns.filter(c => c.filterable && c.accessorKey);
  }, [columns]);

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
          <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto p-1 pr-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full dark:[&::-webkit-scrollbar-track]:bg-slate-800 dark:[&::-webkit-scrollbar-thumb]:bg-slate-600">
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
                          name={`start-${String(col.accessorKey)}`}
                          type="date"
                          value={localFilters?.[col.accessorKey as string]?.start || ''}
                          onChange={(e) => {
                            const newLocal = { ...localFilters };
                            newLocal[col.accessorKey as string] = { ...newLocal[col.accessorKey as string], start: e.target.value };
                            setLocalFilters(newLocal);
                          }}
                          className="w-full px-2 h-8 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:[color-scheme:dark]"
                        />
                        <span className="text-gray-500 text-xs">-</span>
                        <input
                          name={`end-${String(col.accessorKey)}`}
                          type="date"
                          value={localFilters?.[col.accessorKey as string]?.end || ''}
                          onChange={(e) => {
                            const newLocal = { ...localFilters };
                            newLocal[col.accessorKey as string] = { ...newLocal[col.accessorKey as string], end: e.target.value };
                            setLocalFilters(newLocal);
                          }}
                          className="w-full px-2 h-8 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded text-xs text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:[color-scheme:dark]"
                        />
                      </div>
                    )}
                  </div>
                ) : col.filterOptions ? (
                  <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pl-1 pr-2 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-200 [&::-webkit-scrollbar-thumb]:rounded-full dark:[&::-webkit-scrollbar-thumb]:bg-slate-600">
                    {col.filterOptions.map(opt => {
                      const isChecked = Array.isArray(localFilters[col.accessorKey as string]) 
                        ? localFilters[col.accessorKey as string].includes(opt.value) 
                        : localFilters[col.accessorKey as string] === opt.value;
                        
                      const colors = getColorForValue(opt.label || opt.value.toString());
                      
                      return (
                        <label 
                          key={opt.value} 
                          className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-full cursor-pointer transition-all border ${isChecked ? `${colors.bg} ${colors.text} ${colors.border} ring-1 ring-offset-1 ring-offset-white dark:ring-offset-slate-800 ${colors.ring} shadow-sm` : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100 hover:text-gray-900 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-300'}`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            className="sr-only"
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
