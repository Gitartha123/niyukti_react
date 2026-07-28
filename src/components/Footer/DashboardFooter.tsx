import React, { memo } from 'react';

const DashboardFooter: React.FC = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 py-3 px-6 text-sm text-gray-500 dark:text-gray-400">
      <div className="flex flex-col md:flex-row items-center justify-between">
        <p>
          &copy; {currentYear} Government of Assam. All rights reserved.
        </p>
        <div className="flex items-center space-x-4 mt-2 md:mt-0">
          <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Help Support</a>
        </div>
      </div>
    </footer>
  );
};

export default memo(DashboardFooter);
