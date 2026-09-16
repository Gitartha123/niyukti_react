import React, { useEffect, memo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { type AppDispatch, type RootState } from "../../redux/store";
import { logout } from "../../redux/slices/authSlice";
import { fetchUserMenu } from "../../redux/slices/menuSlice";
import { logoutUser } from "../../api/userManagementApi";
import { LogOut, Menu } from "lucide-react";
import AppImage from "../Image/Image";
import niyukti_logo from "../../assets/images/public/logo/niyukti_logo_dark_theme.png";
import SidebarItem from "../Common/SidebarItem";
import { iconMap } from "../../utils/iconMap";

interface SidebarProps {
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { menuTree, isLoading } = useSelector((state: RootState) => state.menu);

  useEffect(() => {
    dispatch(fetchUserMenu());
  }, [dispatch]);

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
        {user?.name && (
          <div className="text-sm font-bold tracking-wider text-white/90 uppercase text-center mt-1">
            {user.name}
          </div>
        )}
      </div>

      {/* Sidebar Navigation */}
      <div className="flex-1 overflow-y-auto py-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <nav className="px-4 space-y-2">
          {isLoading ? (
            <div className="text-center text-sm text-indigo-300 mt-4">Loading menus...</div>
          ) : (
            menuTree.map((menu) => {
              // Dashboard is a special case since it's a single item usually
              const isDashboard = menu.menu_name === 'Dashboard' && menu.items.length === 1 && menu.items[0].route_path === '/dashboard';
              
              if (isDashboard) {
                return (
                  <SidebarItem
                    key={menu.id}
                    href={menu.items[0].route_path}
                    icon={menu.icon_name && iconMap[menu.icon_name] ? iconMap[menu.icon_name] : <Menu className="h-5 w-5" />}
                    title={menu.menu_name}
                    isActive={pathname === menu.items[0].route_path}
                  />
                );
              }

              // My Recruitments is a single direct link without child dropdown
              const isMyRecruitments = menu.menu_name === 'My Recruitments';
              if (isMyRecruitments) {
                const recRoute = menu.items[0]?.route_path || "/recruitments";
                return (
                  <SidebarItem
                    key={menu.id}
                    href={recRoute}
                    icon={menu.icon_name && iconMap[menu.icon_name] ? iconMap[menu.icon_name] : <Menu className="h-5 w-5" />}
                    title={menu.menu_name}
                    isActive={pathname.startsWith("/recruitments")}
                  />
                );
              }

              // Normal grouped menus
              return (
                <SidebarItem
                  key={menu.id}
                  icon={menu.icon_name && iconMap[menu.icon_name] ? iconMap[menu.icon_name] : <Menu className="h-5 w-5" />}
                  title={menu.menu_name}
                  isActive={menu.items.some(item => pathname.startsWith(item.route_path))}
                  dropdownItems={menu.items.map(item => {
                    const mappedIcon = item.icon_name && iconMap[item.icon_name] 
                      ? React.cloneElement(iconMap[item.icon_name] as React.ReactElement<{ className?: string }>, { className: "h-4 w-4" }) 
                      : <Menu className="h-4 w-4 opacity-70" />;
                      
                    return {
                      title: (item.item_name === "Department Users" && user?.user_level === 1) ? "Office Users" : item.item_name,
                      href: item.route_path,
                      isActive: pathname === item.route_path,
                      icon: mappedIcon
                    };
                  })}
                />
              );
            })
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
