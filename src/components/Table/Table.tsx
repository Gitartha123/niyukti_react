import React, { useState } from "react";
import { Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import type { TableProps } from "../../types/Table";

const FONT_SIZES = ["text-sm", "text-base", "text-lg"];

function Table<T>({ columns, data, title, emptyMessage = "No data available", actionButton }: TableProps<T>) {
  const [fontSizeIndex, setFontSizeIndex] = useState(0); // Default to text-sm

  const increaseFont = () => {
    setFontSizeIndex((prev) => Math.min(prev + 1, FONT_SIZES.length - 1));
  };

  const decreaseFont = () => {
    setFontSizeIndex((prev) => Math.max(prev - 1, 0));
  };

  const currentFontSize = FONT_SIZES[fontSizeIndex];

  return (
    <div className="w-full flex flex-col bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden transition-colors">
      {/* Table Header/Toolbar */}
      <div className="p-4 border-b border-gray-200 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {title ? (
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{title}</h3>
        ) : (
          <div />
        )}
        
        {/* Toolbar Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search in table..."
              className="w-full pl-9 pr-4 py-1.5 h-9 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-lg text-sm text-gray-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
          </div>

          {/* Filter Button */}
          <button className="flex items-center gap-2 px-3 py-1.5 h-9 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-sm text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm">
            <Filter className="h-4 w-4 text-gray-500 dark:text-slate-400" />
            <span className="hidden sm:inline">Filter</span>
          </button>

          {/* Sort Button */}
          <button className="flex items-center gap-2 px-3 py-1.5 h-9 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-sm text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm">
            <ArrowUpDown className="h-4 w-4 text-gray-500 dark:text-slate-400" />
            <span className="hidden sm:inline">Sort</span>
          </button>

          {/* Divider */}
          <div className="h-6 w-px bg-gray-200 dark:bg-slate-700 mx-1 hidden sm:block"></div>

          {/* Font Size Controls */}
          <div className="flex items-center gap-1">
            <span className="text-xs font-medium text-gray-500 dark:text-slate-400 mr-1 hidden lg:inline">A :</span>
            <button
              onClick={decreaseFont}
              disabled={fontSizeIndex === 0}
              className="px-2 py-1 h-9 min-w-[32px] flex items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors font-medium border border-gray-200 dark:border-slate-700 shadow-sm"
              title="Decrease Font Size"
              aria-label="Decrease Font Size"
            >
              -
            </button>
            <button
              onClick={increaseFont}
              disabled={fontSizeIndex === FONT_SIZES.length - 1}
              className="px-2 py-1 h-9 min-w-[32px] flex items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors font-medium border border-gray-200 dark:border-slate-700 shadow-sm"
              title="Increase Font Size"
              aria-label="Increase Font Size"
            >
              +
            </button>
          </div>
          
          {/* Custom Action Button */}
          {actionButton && (
            <>
              <div className="h-6 w-px bg-gray-200 dark:bg-slate-700 mx-1 hidden sm:block"></div>
              {actionButton}
            </>
          )}
        </div>
      </div>

      {/* Table Container for Responsiveness */}
      <div className="overflow-x-auto">
        <table className={`min-w-full divide-y divide-gray-200 dark:divide-slate-800 transition-all duration-200 ${currentFontSize}`}>
          <thead className="bg-gray-50 dark:bg-slate-800/50">
            <tr>
              {columns.map((col, index) => (
                <th
                  key={index}
                  scope="col"
                  className={`px-6 py-4 text-left font-semibold text-gray-600 dark:text-slate-300 uppercase tracking-wider ${col.className || ""}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-900 divide-y divide-gray-200 dark:divide-slate-800">
            {data.length > 0 ? (
              data.map((item, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                  {columns.map((col, colIndex) => (
                    <td
                      key={colIndex}
                      className={`px-6 py-4 whitespace-nowrap text-gray-900 dark:text-slate-200 ${col.className || ""}`}
                    >
                      {col.cell
                        ? col.cell(item, rowIndex)
                        : col.accessorKey
                        ? (item[col.accessorKey] as React.ReactNode)
                        : null}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-8 text-center text-gray-500 dark:text-slate-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="text-sm text-gray-600 dark:text-slate-300">
          Showing <span className="font-semibold text-gray-900 dark:text-white">1</span> to <span className="font-semibold text-gray-900 dark:text-white">10</span> of <span className="font-semibold text-gray-900 dark:text-white">200</span> entries
        </span>
        
        <div className="flex items-center gap-1.5">
          <button className="flex items-center justify-center p-2 rounded-lg text-sm font-medium text-gray-500 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm">
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <button className="flex items-center justify-center w-8 h-8 rounded-lg text-sm font-medium text-white bg-indigo-600 border border-indigo-600 shadow-sm">
            1
          </button>
          <button className="flex items-center justify-center w-8 h-8 rounded-lg text-sm font-medium text-gray-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm">
            2
          </button>
          <button className="flex items-center justify-center w-8 h-8 rounded-lg text-sm font-medium text-gray-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm">
            3
          </button>
          <span className="text-gray-500 dark:text-slate-400 px-1">...</span>
          <button className="flex items-center justify-center w-8 h-8 rounded-lg text-sm font-medium text-gray-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm">
            20
          </button>
          
          <button className="flex items-center justify-center p-2 rounded-lg text-sm font-medium text-gray-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default React.memo(Table) as typeof Table;
