import React, { useState, useEffect } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { getSubMenus } from "../../../api/authorizationMatrixApi";

interface ViewMenuItemsProps {
    items: any[];
    loading?: boolean;
    selectedLevel: number;
    onCheckboxChange?: (menuId: number, isChecked: boolean) => void;
}

const ViewMenuItems: React.FC<ViewMenuItemsProps> = ({ items, loading, selectedLevel, onCheckboxChange }) => {
    const [expanded, setExpanded] = useState<Record<string, boolean>>({});
    const [subMenus, setSubMenus] = useState<Record<string, any[]>>({});
    const [loadingSubMenus, setLoadingSubMenus] = useState<Record<string, boolean>>({});

    // Reset expanded and fetched submenus when selected level changes
    useEffect(() => {
        setExpanded({});
        setSubMenus({});
    }, [selectedLevel]);

    const toggleExpand = async (mainMenu: string) => {
        const isCurrentlyExpanded = expanded[mainMenu];
        
        // Toggle state
        setExpanded(prev => ({ ...prev, [mainMenu]: !isCurrentlyExpanded }));
        
        // If we are expanding and haven't fetched sub-menus yet
        if (!isCurrentlyExpanded && !subMenus[mainMenu]) {
            setLoadingSubMenus(prev => ({ ...prev, [mainMenu]: true }));
            try {
                const results = await getSubMenus(mainMenu, selectedLevel);
                setSubMenus(prev => ({ ...prev, [mainMenu]: Array.isArray(results) ? results : (results as any).data || [] }));
            } catch (error) {
                console.error("Failed to fetch sub-menus", error);
            } finally {
                setLoadingSubMenus(prev => ({ ...prev, [mainMenu]: false }));
            }
        }
    };

    const handleCheck = (mainMenu: string, menuId: number, isChecked: boolean) => {
        // Update local state to reflect UI change
        setSubMenus(prev => {
            const currentSubs = prev[mainMenu] || [];
            const updatedSubs = currentSubs.map(s => s.menu_id === menuId ? { ...s, active: isChecked ? 1 : 0 } : s);
            return { ...prev, [mainMenu]: updatedSubs };
        });

        // Notify parent component of the change
        if (onCheckboxChange) {
            onCheckboxChange(menuId, isChecked);
        }
    };

    return (
        <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-semibold text-slate-800 dark:text-white mb-6">
                Assign Menu Items
            </h2>
            
            {loading ? (
                <div className="flex justify-center items-center py-12">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                </div>
            ) : items.length === 0 ? (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50">
                    <p>No menu items available.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {items.map((item, index) => {
                        const isExpanded = expanded[item.main_menu];
                        const isLoading = loadingSubMenus[item.main_menu];
                        const subs = subMenus[item.main_menu] || [];

                        return (
                            <div key={`${item.menu_id}-${index}`} className="flex flex-col bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg overflow-hidden transition-all duration-200 hover:border-blue-200 dark:hover:border-blue-800">
                                {/* Main Menu Bar */}
                                <div 
                                    className="flex items-center justify-between p-4 cursor-pointer group"
                                    onClick={() => toggleExpand(item.main_menu)}
                                >
                                    <div className="flex flex-col">
                                        <span className="font-medium text-slate-700 dark:text-slate-200 text-base">
                                            {item.main_menu || "Unnamed Menu"}
                                        </span>
                                    </div>
                                    <button 
                                        type="button"
                                        className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-400 dark:text-slate-300 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/30 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:border-blue-200 dark:group-hover:border-blue-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                        aria-label={isExpanded ? "Collapse" : "Expand"}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleExpand(item.main_menu);
                                        }}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : isExpanded ? (
                                            <X className="w-4 h-4" />
                                        ) : (
                                            <Plus className="w-4 h-4" />
                                        )}
                                    </button>
                                </div>
                                
                                {/* Sub Menu Section */}
                                {isExpanded && (
                                    <div className="bg-white dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700 p-4 space-y-2">
                                        {isLoading ? (
                                            <div className="flex justify-center py-4">
                                                <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                                            </div>
                                        ) : subs.length === 0 ? (
                                            <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-2">No sub-items found.</p>
                                        ) : (
                                            subs.map((sub, subIndex) => (
                                                <div 
                                                    key={`sub-${sub.menu_id}-${subIndex}`}
                                                    className="flex items-center p-3 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
                                                >
                                                    <input 
                                                        type="checkbox" 
                                                        checked={sub.active === 1}
                                                        onChange={(e) => handleCheck(item.main_menu, sub.menu_id, e.target.checked)}
                                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600 cursor-pointer"
                                                        id={`checkbox-${sub.menu_id}`}
                                                    />
                                                    <label htmlFor={`checkbox-${sub.menu_id}`} className="ml-3 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer w-full">
                                                        {sub.menu_text || "Unnamed Sub-menu"}
                                                    </label>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ViewMenuItems;
