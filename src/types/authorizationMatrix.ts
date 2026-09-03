export interface ManageUrlsData {
  id: number;
  controller_name: string;
  controller_desc: string;
  function_name: string;
  function_desc: string;
}

export interface AuthMenu {
  id: number;
  menu_name: string;
  icon_name: string | null;
  display_order: number;
  is_active: number;
  created_at?: string;
  updated_at?: string;
}

export interface AuthMenuItem {
  id: number;
  menu_id: number;
  item_name: string;
  route_id: number;
  route?: AuthRoute;
  icon_name: string | null;
  display_order: number;
  is_active: number;
  created_at?: string;
  updated_at?: string;
}


export interface DynamicMenuResponse {
  id: number;
  menu_name: string;
  icon_name: string | null;
  items: {
    id: number;
    item_name: string;
    route_path: string;
    icon_name: string | null;
    is_enabled?: boolean;
  }[];
}

export interface AuthRoute {
  id: number;
  route_path: string;
  description: string | null;
  requires_auth: number;
  created_at?: string;
  updated_at?: string;
}

export interface AuthRoutePermission {
  id: number;
  userlevel_id: number;
  route_id: number;
  is_enabled: number;
}
