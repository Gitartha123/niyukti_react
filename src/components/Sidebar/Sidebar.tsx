import { memo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { type RootState } from "../../redux/store";
import { logout } from "../../redux/slices/authSlice";
import { logoutUser } from "../../api/userManagementApi";
import { LayoutDashboard, ClipboardList, Database, Users, Shield, LogOut } from "lucide-react";
import AppImage from "../Image/Image";
import niyukti_logo from "../../assets/images/public/logo/niyukti_logo_dark_theme.png";
import SidebarItem from "../Common/SidebarItem";

interface SidebarProps {
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // user_level corresponds to the 'role' property in our Redux auth state
  const userRole = user?.role;

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error("Logout API failed", err);
    } finally {
      // Always clear the frontend state and redirect
      dispatch(logout());
      navigate("/login");
    }
  };

  return (
    <aside
      className={`absolute inset-y-0 left-0 z-40 w-64 transform bg-gradient-to-b from-[#020024] to-[#090979] text-white transition-transform duration-300 ease-in-out border-r border-indigo-950/20 shadow-lg flex flex-col ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Sidebar Header with Logo */}
      <div className="flex flex-col items-center justify-center p-6 border-b border-white/10 shrink-0">
        <a href="/" className="group flex items-center mb-3">
          <AppImage
            src={niyukti_logo}
            className="h-10 w-auto transition-transform duration-300 group-hover:scale-105"
            alt="Niyukti Logo"
            loading="eager"
          />
        </a>
        {user?.username && (
          <div className="text-sm font-bold tracking-wider text-white/90 uppercase">
            {user.username}
          </div>
        )}
      </div>

      {/* Sidebar Navigation */}
      <div className="flex-1 overflow-y-auto py-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <nav className="px-4 space-y-2">
          <SidebarItem
            href="/dashboard"
            icon={<LayoutDashboard className="h-5 w-5" />}
            title="Dashboard"
            isActive={pathname === "/dashboard"}
          />
          
          {/* Only show these menu items if user_level === 0 */}
          {userRole === 0 && (
            <>
              <SidebarItem
                icon={<ClipboardList className="h-5 w-5" />}
                title="Onboarding"
                isActive={pathname.startsWith("/onboarding")}
                dropdownItems={[
                  { title: "Approve Request", href: "/onboarding/approve", isActive: pathname === "/onboarding/approve" },
                  { title: "View Onboarded", href: "/onboarding/view", isActive: pathname === "/onboarding/view" }
                ]}
              />
              <SidebarItem
                icon={<Database className="h-5 w-5" />}
                title="Master Data"
                isActive={pathname.startsWith("/master-data")}
                dropdownItems={[
                  { title: "Edit Application Input Field", href: "/master-data/edit-input", isActive: pathname === "/master-data/edit-input" },
                  { title: "Manage Qualification name", href: "/master-data/qualifications", isActive: pathname === "/master-data/qualifications" },
                  { title: "Manage Document Name", href: "/master-data/documents", isActive: pathname === "/master-data/documents" },
                  { title: "Manage Reservation category", href: "/master-data/reservation", isActive: pathname === "/master-data/reservation" },
                  { title: "Manage Rejection Ground", href: "/master-data/rejection", isActive: pathname === "/master-data/rejection" }
                ]}
              />
              <SidebarItem
                icon={<Users className="h-5 w-5" />}
                title="User Management"
                isActive={pathname.startsWith("/users")}
                dropdownItems={[
                  { title: "Audit Trail", href: "/users/audit-trail", isActive: pathname === "/users/audit-trail" },
                  { title: "Manage User levels", href: "/users/levels", isActive: pathname === "/users/levels" },
                  { title: "Manage Department User", href: "/users/department", isActive: pathname === "/users/department" }
                ]}
              />
              <SidebarItem
                icon={<Shield className="h-5 w-5" />}
                title="Authorization Matrix"
                isActive={pathname.startsWith("/auth-matrix")}
                dropdownItems={[
                  { title: "Manage URLs", href: "/auth-matrix/urls", isActive: pathname === "/auth-matrix/urls" },
                  { title: "URL-Userlevel Mapping", href: "/auth-matrix/mapping", isActive: pathname === "/auth-matrix/mapping" }
                ]}
              />
            </>
          )}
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
