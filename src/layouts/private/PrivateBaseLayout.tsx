import { useState, useCallback } from "react";
import Topbar from "../../components/Header/Topbar";
import Sidebar from "../../components/Sidebar/Sidebar";
import DashboardFooter from "../../components/Footer/DashboardFooter";

const PrivateBaseLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  return (
    <div className="h-screen bg-gray-50 dark:bg-slate-950 flex flex-col overflow-hidden text-slate-900 dark:text-slate-100">
      <div className="shrink-0 z-50">
        <Topbar onToggleSidebar={toggleSidebar} />
      </div>
      
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar isOpen={isSidebarOpen} />
        
        {/* Main Content Area */}
        <main
          className={`flex-1 flex flex-col overflow-y-auto transition-all duration-300 ease-in-out ${
            isSidebarOpen ? "md:ml-64" : "ml-0"
          }`}
        >
          <div className="flex-1 p-4 sm:p-6 lg:p-8">
            {children}
          </div>
          <div className="mt-auto shrink-0">
            <DashboardFooter />
          </div>
        </main>
      </div>
    </div>
  );
};

export default PrivateBaseLayout;
