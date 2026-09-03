import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import FormSelect from "../../../components/Forms/ForminputSelect";
import Button from "../../../components/Button/Button";
import { useDispatch } from "react-redux";
import { fetchUserMenu } from "../../../redux/slices/menuSlice";
import { type AppDispatch } from "../../../redux/store";
import { List, GripHorizontal, Activity, ArrowLeft, Link as LinkIcon } from "lucide-react";
import AuthorizationMatrixPageLayout from "../../../components/DashboardModules/AuthorizationMatrix/AuthorizationMatrixPageLayout";
import { isRequired, isAlphaNumericChars, isMaxLength, isNumeric, isAlphabetic } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import { getAuthMenus, getAuthMenuItems, createAuthMenuItem, updateAuthMenuItem, getAuthRoutes } from "../../../api/authorizationMatrixApi";
import { availableIcons } from "../../../utils/iconMap";

const AddMenuItem: React.FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { id } = useParams<{ id: string }>();
    const isEditMode = !!id;
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch<AppDispatch>();

    // Fetch menus for dropdown
    const { data: menus = [], isFetching: isFetchingMenus } = useQuery({
        queryKey: ["authMenus", "all"],
        queryFn: () => getAuthMenus(),
    });

    // Fetch auth routes for dropdown (only unassigned, or excluding current item)
    const { data: routes = [], isFetching: isFetchingRoutes } = useQuery({
        queryKey: ["authRoutes", "unassigned", isEditMode ? id : "all"],
        queryFn: () => getAuthRoutes({ 
            unassignedOnly: true, 
            excludeMenuItemId: isEditMode ? parseInt(id!) : undefined 
        } as any),
    });

    // Fetch menu item to edit
    const { data: queryData, isFetching: isFetchingItem } = useQuery({
        queryKey: ["authMenuItems", isEditMode ? id : "all"],
        queryFn: () => getAuthMenuItems(undefined, { page: 1, limit: 1000 }), // get enough to find
        enabled: isEditMode,
    });

    const menuItemData = isEditMode && queryData?.data ? queryData.data.find((m: any) => m.id === parseInt(id!)) : null;

    const { values: formData, errors: fieldErrors, handleChange, validateAll, setFieldValue } = useForm({
        menuId: "",
        itemName: "",
        routeId: "",
        iconName: "",
        displayOrder: "1",
        isActive: "1"
    }, {
        menuId: [{ check: isRequired, message: "Parent Menu is required" }],
        itemName: [
            { check: isRequired, message: "Item Name is required" },
            { check: isAlphaNumericChars, message: "Item Name can only contain letters, numbers, spaces and basic punctuation" },
            { check: (val) => isMaxLength(val, 50), message: "Item Name cannot exceed 50 characters" }
        ],
        routeId: [], // Optional field
        iconName: [
            { check: isAlphabetic, message: "Icon Name can only contain letters" },
            { check: (val) => isMaxLength(val, 30), message: "Icon Name cannot exceed 30 characters" }
        ],
        displayOrder: [
            { check: isRequired, message: "Display Order is required" },
            { check: isNumeric, message: "Display Order must be a number" },
            { check: (val) => parseInt(val) >= 1, message: "Display Order must be at least 1" }
        ]
    });

    useEffect(() => {
        if (isEditMode && menuItemData) {
            setFieldValue("menuId", menuItemData.menu_id?.toString());
            setFieldValue("itemName", menuItemData.item_name);
            setFieldValue("routeId", menuItemData.route_id ? menuItemData.route_id.toString() : "");
            setFieldValue("iconName", menuItemData.icon_name || "");
            setFieldValue("displayOrder", menuItemData.display_order?.toString() || "1");
            setFieldValue("isActive", menuItemData.is_active?.toString() || "1");
        }
    }, [menuItemData, isEditMode]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateAll()) {
            toast.error("Please fix the errors in the form");
            return;
        }

        setLoading(true);
        try {
            const payload = {
                menu_id: parseInt(formData.menuId),
                item_name: formData.itemName,
                route_id: formData.routeId ? parseInt(formData.routeId) : null,
                icon_name: formData.iconName || null,
                display_order: parseInt(formData.displayOrder),
                is_active: parseInt(formData.isActive)
            };

            if (isEditMode) {
                await updateAuthMenuItem(parseInt(id!), payload);
                toast.success("Menu item updated successfully");
            } else {
                await createAuthMenuItem(payload);
                toast.success("Menu item created successfully");
            }

            queryClient.invalidateQueries({ queryKey: ["authMenuItems"] });
            dispatch(fetchUserMenu());
            navigate("/auth-matrix/menu-items");
        } catch (error: any) {
            const msg = error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} menu item`;
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const isLoading = isFetchingMenus || isFetchingRoutes || (isEditMode && isFetchingItem);

    return (
        <AuthorizationMatrixPageLayout title="" isLoading={isLoading}>
            <div className="w-full max-w-4xl mx-auto">
                <FormLayout title={isEditMode ? "Edit Menu Item" : "Add New Menu Item"} width="w-full">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                        <FormSelect
                            label="Parent Menu"
                            name="menuId"
                            value={formData.menuId}
                            onChange={handleChange}
                            error={fieldErrors.menuId}
                            required
                        >
                        <option value="" disabled>Select Parent Menu</option>
                        {menus?.data ? menus.data.map((menu: any) => (
                            <option key={menu.id} value={menu.id}>{menu.menu_name}</option>
                        )) : menus.map((menu: any) => (
                            <option key={menu.id} value={menu.id}>{menu.menu_name}</option>
                        ))}
                    </FormSelect>

                        <FormInput
                            label="Item Name"
                            name="itemName"
                            value={formData.itemName}
                            onChange={handleChange}
                            error={fieldErrors.itemName}
                            icon={List}
                            placeholder="e.g. Add User"
                            required
                        />

                        <FormSelect
                            label="Auth Route"
                            name="routeId"
                            value={formData.routeId}
                            onChange={handleChange}
                            error={fieldErrors.routeId}
                            icon={LinkIcon}
                        >
                            <option value="">None / Unassigned</option>
                            {routes?.data ? routes.data.map((route: any) => (
                                <option key={route.id} value={route.id}>{route.route_path} {route.description ? `(${route.description})` : ''}</option>
                            )) : routes.map((route: any) => (
                                <option key={route.id} value={route.id}>{route.route_path} {route.description ? `(${route.description})` : ''}</option>
                            ))}
                        </FormSelect>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Icon Name (Lucide)
                        </label>
                        <div className="relative">
                            <input
                                list="icon-options"
                                name="iconName"
                                value={formData.iconName}
                                onChange={handleChange}
                                placeholder="e.g. Users, Database"
                                className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors w-full"
                            />
                            <datalist id="icon-options">
                                {availableIcons.map(icon => (
                                    <option key={icon} value={icon} />
                                ))}
                            </datalist>
                        </div>
                    </div>

                        <FormInput
                            label="Display Order"
                            name="displayOrder"
                            type="number"
                            value={formData.displayOrder}
                            onChange={handleChange}
                            error={fieldErrors.displayOrder}
                            icon={GripHorizontal}
                            required
                            min="1"
                        />

                        <FormSelect
                            label="Active Status"
                            name="isActive"
                            value={formData.isActive}
                            onChange={handleChange}
                            error={fieldErrors.isActive}
                            icon={Activity}
                        >
                            <option value="1">Active</option>
                            <option value="0">Inactive</option>
                        </FormSelect>
                    </div>

                    <div className="flex gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                        <Button 
                            text={loading ? "Saving..." : (isEditMode ? "Update Item" : "Save Item")}
                            disabled={loading}
                            type="submit"
                        />
                        <Button 
                            text="Reset"
                            type="button" 
                            onClick={() => {
                                setFieldValue("menuId", "");
                                setFieldValue("itemName", "");
                                setFieldValue("routeId", "");
                                setFieldValue("iconName", "");
                                setFieldValue("displayOrder", "1");
                                setFieldValue("isActive", "1");
                            }}
                            className="bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:text-white dark:hover:bg-red-700 border-none"
                        />
                        <Button 
                            text="Back to List"
                            type="button" 
                            onClick={() => navigate("/auth-matrix/menu-items")} 
                            className="ml-auto bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-500 dark:text-white dark:hover:bg-gray-600 border-none"
                        />
                    </div>
                </form>
            </FormLayout>
            </div>
        </AuthorizationMatrixPageLayout>
    );
};

export default AddMenuItem;
