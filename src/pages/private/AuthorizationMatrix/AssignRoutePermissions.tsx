import React, { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { fetchCurrentUser } from "../../../redux/slices/authSlice";
import type { RootState, AppDispatch } from "../../../redux/store";
import AuthorizationMatrixPageLayout from "../../../components/DashboardModules/AuthorizationMatrix/AuthorizationMatrixPageLayout";
import SelectUserLevelform from "../../../components/DashboardModules/AuthorizationMatrix/SelectUserLevelform";
import { getAuthRoutePermissions, setAuthRoutePermissions } from "../../../api/authorizationMatrixApi";
import Button from "../../../components/Button/Button";
import { Save, Search, ChevronLeft, ChevronRight, Filter } from "lucide-react";
import TableLoader from "../../../components/Common/TableLoader";

const AssignRoutePermissions: React.FC = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector((state: RootState) => state.auth.user);
  
  const [selectedUserLevel, setSelectedUserLevel] = useState<string>("");
  const [localPermissions, setLocalPermissions] = useState<Record<number, boolean>>({});

  // Pagination & Filtering state
  const [page, setPage] = useState(1);
  const limit = 10;
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterEnabled, setFilterEnabled] = useState<string>(""); // "", "1", "0"

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1); // reset to page 1 on search
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: routesData, isLoading, isFetching } = useQuery({
    queryKey: ["routePermissions", selectedUserLevel, page, debouncedSearch, filterEnabled],
    queryFn: () => {
        const filters: any = {};
        if (filterEnabled !== "") filters.is_enabled = filterEnabled;
        return getAuthRoutePermissions(Number(selectedUserLevel), { 
            page, 
            limit, 
            search: debouncedSearch, 
            sortBy: 'route_path', 
            sortOrder: 'asc', 
            filters: Object.keys(filters).length > 0 ? JSON.stringify(filters) : undefined 
        });
    },
    enabled: !!selectedUserLevel,
  });

  const routes = routesData?.data || [];
  const meta = routesData?.meta || { totalItems: 0, totalPages: 1, currentPage: 1 };

  const groupedRoutes = useMemo(() => {
    if (!routes || routes.length === 0) return {};
    
    return routes.reduce((acc: Record<string, any[]>, route: any) => {
      const parts = route.route_path.split('/').filter(Boolean);
      const prefix = parts.length > 0 ? parts[0] : 'root';
      
      if (!acc[prefix]) acc[prefix] = [];
      acc[prefix].push(route);
      return acc;
    }, {});
  }, [routes]);

  const updateMutation = useMutation({
    mutationFn: (payload: { userlevel_id: number; permissions: { route_id: number; is_enabled: boolean }[] }) => 
      setAuthRoutePermissions(payload.userlevel_id, payload.permissions),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["routePermissions"] });
      
      // If the admin is updating their own role's permissions, refresh the Redux state
      if (currentUser && currentUser.role === Number(selectedUserLevel)) {
        dispatch(fetchCurrentUser());
      }
      
      toast.success("Route Permissions saved successfully!");
    },
    onError: () => {
      toast.error("Failed to save route permissions.");
    }
  });

  // Sync local state with current page data
  useEffect(() => {
    if (routes && routes.length > 0) {
      setLocalPermissions(prev => {
        const newPerms = { ...prev };
        routes.forEach((route: any) => {
          newPerms[route.id] = route.is_enabled;
        });
        return newPerms;
      });
    }
  }, [routes]);

  const handleCheckboxChange = (routeId: number, checked: boolean) => {
    setLocalPermissions(prev => ({
      ...prev,
      [routeId]: checked
    }));
  };

  const handleSelectGroup = (prefix: string, checked: boolean) => {
    const routesInGroup = groupedRoutes[prefix] || [];
    setLocalPermissions(prev => {
      const next = { ...prev };
      routesInGroup.forEach((route: any) => {
        next[route.id] = checked;
      });
      return next;
    });
  };

  const handleSelectAllPage = (checked: boolean) => {
    setLocalPermissions(prev => {
      const next = { ...prev };
      routes.forEach((route: any) => {
        next[route.id] = checked;
      });
      return next;
    });
  };

  const handleSave = () => {
    if (!selectedUserLevel) return;
    
    // We only send the routes that are currently visible on the page, 
    // because the backend is designed to upsert exactly what we pass to it.
    const payload = routes.map((route: any) => ({
      route_id: route.id,
      is_enabled: localPermissions[route.id] || false
    }));

    updateMutation.mutate({
      userlevel_id: Number(selectedUserLevel),
      permissions: payload
    });
  };

  const allSelectedPage = routes.length > 0 && routes.every((r: any) => localPermissions[r.id]);
  const someSelectedPage = routes.length > 0 && routes.some((r: any) => localPermissions[r.id]) && !allSelectedPage;

  return (
    <AuthorizationMatrixPageLayout title="Assign Standalone Route Permissions">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 mb-6">
        <SelectUserLevelform 
          selectedLevel={selectedUserLevel} 
          onSelectLevel={(val) => {
             setSelectedUserLevel(val);
             setPage(1); // Reset page on role change
          }} 
        />
      </div>

      {selectedUserLevel && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 relative">
          {/* Header & Controls */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6 border-b border-slate-200 dark:border-slate-700 pb-4">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
              Standalone Route Access Permissions
            </h2>
            
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="relative min-w-[250px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search routes..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                />
              </div>

              {/* Filter */}
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <select
                  value={filterEnabled}
                  onChange={(e) => {
                    setFilterEnabled(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9 pr-8 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none cursor-pointer"
                >
                  <option value="">All Statuses</option>
                  <option value="1">Assigned</option>
                  <option value="0">Unassigned</option>
                </select>
              </div>

              {/* Save Button */}
              <Button onClick={handleSave} className="flex items-center gap-2" disabled={updateMutation.isPending}>
                <Save className="w-4 h-4" />
                <span>{updateMutation.isPending ? "Saving..." : "Save Current Page"}</span>
              </Button>
            </div>
          </div>

          {(isLoading || isFetching) ? (
            <TableLoader />
          ) : routes.length > 0 ? (
            <div className="space-y-6">
              
              <div className="flex items-center p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                <input 
                  type="checkbox"
                  id="selectAllPage"
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  checked={allSelectedPage}
                  ref={el => { if (el) el.indeterminate = someSelectedPage; }}
                  onChange={(e) => handleSelectAllPage(e.target.checked)}
                />
                <label htmlFor="selectAllPage" className="ml-3 font-semibold text-slate-700 dark:text-slate-200 cursor-pointer select-none">
                  Select All on this Page ({routes.length})
                </label>
              </div>

              <div className="flex flex-col gap-6 w-full">
                {Object.entries(groupedRoutes).map(([prefix, groupRoutes]: [string, any]) => {
                  const groupAllSelected = groupRoutes.every((r: any) => localPermissions[r.id]);
                  const groupSomeSelected = groupRoutes.some((r: any) => localPermissions[r.id]) && !groupAllSelected;

                  return (
                    <div key={prefix} className="flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow w-full">
                      {/* Card Header */}
                      <div className="bg-slate-50 dark:bg-slate-800 px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <input 
                            type="checkbox"
                            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            checked={groupAllSelected}
                            ref={el => { if (el) el.indeterminate = groupSomeSelected; }}
                            onChange={(e) => handleSelectGroup(prefix, e.target.checked)}
                          />
                          <h3 className="font-semibold text-slate-800 dark:text-white capitalize">
                            {prefix} <span className="text-xs font-normal text-slate-500 bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full ml-1">{groupRoutes.length}</span>
                          </h3>
                        </div>
                      </div>
                      
                      {/* Card Body - Now Horizontal Grid */}
                      <div className="p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {groupRoutes.map((route: any) => (
                          <div 
                            key={route.id} 
                            className="flex items-start p-3 border border-slate-100 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group cursor-pointer"
                            onClick={() => handleCheckboxChange(route.id, !localPermissions[route.id])}
                          >
                            <input 
                              type="checkbox"
                              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer mt-0.5 shrink-0"
                              checked={localPermissions[route.id] || false}
                              onChange={(e) => handleCheckboxChange(route.id, e.target.checked)}
                              onClick={(e) => e.stopPropagation()}
                            />
                            <div className="ml-3 flex flex-col">
                              <span className="font-mono text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 break-all leading-tight">
                                {route.route_path}
                              </span>
                              {route.description && (
                                <span className="text-xs text-slate-500 dark:text-slate-500 mt-1" title={route.description}>
                                  {route.description}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Pagination */}
              {meta.totalPages > 1 && (
                <div className="pt-6 mt-6 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <span className="text-sm text-slate-600 dark:text-slate-300">
                    Showing <span className="font-semibold text-slate-900 dark:text-white">{(meta.currentPage - 1) * limit + 1}</span> to <span className="font-semibold text-slate-900 dark:text-white">{Math.min(meta.currentPage * limit, meta.totalItems)}</span> of <span className="font-semibold text-slate-900 dark:text-white">{meta.totalItems}</span> routes
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    <button 
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={meta.currentPage === 1}
                      className="flex items-center justify-center p-2 rounded-lg text-sm font-medium text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    
                    {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => {
                      let pageNum = i + 1;
                      if (meta.totalPages > 5 && meta.currentPage > 3) {
                        pageNum = meta.currentPage - 2 + i;
                        if (pageNum > meta.totalPages) return null;
                      }
                      if (pageNum > meta.totalPages) return null;

                      return (
                        <button 
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`flex items-center justify-center w-8 h-8 rounded-lg text-sm font-medium shadow-sm transition-colors ${
                            meta.currentPage === pageNum 
                              ? "text-white bg-blue-600 border border-blue-600" 
                              : "text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    
                    {meta.totalPages > 5 && meta.currentPage < meta.totalPages - 2 && (
                      <span className="text-slate-500 dark:text-slate-400 px-1">...</span>
                    )}
                    
                    <button 
                      onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))}
                      disabled={meta.currentPage === meta.totalPages}
                      className="flex items-center justify-center p-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-dashed border-slate-300 dark:border-slate-700">
              <p className="text-lg">No routes found matching your criteria.</p>
              <p className="text-sm mt-1">Try clearing your filters or selecting a different user level.</p>
            </div>
          )}
        </div>
      )}
    </AuthorizationMatrixPageLayout>
  );
};

export default AssignRoutePermissions;
