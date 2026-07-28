import { memo } from "react";
import { LayoutDashboard, ClipboardList, Database, Users, Shield, LogOut } from "lucide-react";
import AppImage from "../Image/Image";
import niyukti_logo from "../../assets/images/public/logo/niyukti_logo_dark_theme.png";
import SidebarItem from "../Common/SidebarItem";

interface SidebarProps {
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const handleLogout = () => {
    console.log("Logout clicked");
  };

  return (
    <aside
      className={`absolute inset-y-0 left-0 z-40 w-64 transform bg-gradient-to-b from-[#020024] to-[#090979] text-white transition-transform duration-300 ease-in-out border-r border-indigo-950/20 shadow-lg flex flex-col ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Sidebar Header with Logo */}
      <div className="flex items-center justify-center p-6 border-b border-white/10 shrink-0">
        <a href="/" className="group flex items-center">
          <AppImage
            src={niyukti_logo}
            className="h-10 w-auto transition-transform duration-300 group-hover:scale-105"
            alt="Niyukti Logo"
            loading="eager"
          />
        </a>
      </div>

      {/* Sidebar Navigation */}
      <div className="flex-1 overflow-y-auto py-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <nav className="px-4 space-y-2">
          <SidebarItem
            href="/dashboard"
            icon={<LayoutDashboard className="h-5 w-5" />}
            title="Dashboard"
            isActive={true}
          />
          <SidebarItem
            icon={<ClipboardList className="h-5 w-5" />}
            title="Onboarding"
            dropdownItems={[
              { title: "Approve Request", href: "/onboarding/approve" },
              { title: "View Onboarded", href: "/onboarding/view" }
            ]}
          />
          <SidebarItem
            icon={<Database className="h-5 w-5" />}
            title="Master Data"
            dropdownItems={[
              { title: "Edit Application Input Field", href: "/master-data/edit-input" },
              { title: "Manage Qualification name", href: "/master-data/qualifications" },
              { title: "Manage Document Name", href: "/master-data/documents" },
              { title: "Manage Reservation category", href: "/master-data/reservation" },
              { title: "Manage Rejection Ground", href: "/master-data/rejection" }
            ]}
          />
          <SidebarItem
            icon={<Users className="h-5 w-5" />}
            title="User Management"
            dropdownItems={[
              { title: "Audit Trail", href: "/users/audit-trail" },
              { title: "Manage User levels", href: "/users/levels" },
              { title: "Manage Department User", href: "/users/department" }
            ]}
          />
          <SidebarItem
            icon={<Shield className="h-5 w-5" />}
            title="Authorization Matrix"
            dropdownItems={[
              { title: "Manage URLs", href: "/auth-matrix/urls" },
              { title: "URL-Userlevel Mapping", href: "/auth-matrix/mapping" }
            ]}
          />
        </nav>
      </div>

      {/* Sidebar Footer with Logout */}
      <div className="p-4 border-t border-white/10 shrink-0">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3 transition-all duration-200 hover:bg-red-500/20 text-red-100 hover:text-white"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default memo(Sidebar);
