import React from "react";

export interface SidebarDropdownItem {
  title: string;
  href: string;
  isActive?: boolean;
}

export interface SidebarItemProps {
  icon?: React.ReactNode;
  title: string;
  href?: string;
  isActive?: boolean;
  dropdownItems?: SidebarDropdownItem[];
}
