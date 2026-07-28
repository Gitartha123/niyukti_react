import React, { memo } from "react";

const TableLoader: React.FC = () => {
  return (
    <div className="flex justify-center items-center h-64 w-full bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800">
      <div className="animate-pulse flex space-x-2 items-center text-indigo-500">
        <div className="h-4 w-4 bg-indigo-500 rounded-full animate-bounce"></div>
        <div className="h-4 w-4 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        <div className="h-4 w-4 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
      </div>
    </div>
  );
};

export default memo(TableLoader);
