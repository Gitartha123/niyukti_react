import React, { memo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { SidebarItemProps } from "../../types/Sidebar";

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon,
  title,
  href,
  isActive = false,
  dropdownItems,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasDropdown = dropdownItems && dropdownItems.length > 0;

  const toggleDropdown = (e: React.MouseEvent) => {
    if (hasDropdown) {
      e.preventDefault();
      setIsExpanded((prev) => !prev);
    }
  };

  const Content = (
    <>
      {icon && <span className={isActive ? "text-white" : "text-indigo-300"}>{icon}</span>}
      <span className="flex-1">{title}</span>
      {hasDropdown && (
        <span className="ml-auto text-indigo-300">
          {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </span>
      )}
    </>
  );

  const containerClasses = `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors cursor-pointer ${isActive
      ? "bg-white/20 font-semibold text-white shadow-inner"
      : "hover:bg-white/10 text-slate-100"
    }`;

  return (
    <div className="flex flex-col">
      {href && !hasDropdown ? (
        <Link to={href} className={containerClasses}>
          {Content}
        </Link>
      ) : (
        <div onClick={toggleDropdown} className={containerClasses}>
          {Content}
        </div>
      )}

      {/* Dropdown Items */}
      {hasDropdown && isExpanded && (
        <div className="mt-1 flex flex-col space-y-1 pl-12 pr-4">
          {dropdownItems.map((item, index) => (
            <Link
              key={index}
              to={item.href || "#"}
              className={`flex items-center gap-2 py-2 px-3 rounded-lg text-sm transition-colors ${item.isActive
                  ? "bg-white/10 font-medium text-white"
                  : "text-indigo-200 hover:text-white hover:bg-white/5"
                }`}
            >
              {item.icon && <span className={item.isActive ? "text-white" : "text-indigo-300"}>{item.icon}</span>}
              <span>{item.title}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default memo(SidebarItem);
