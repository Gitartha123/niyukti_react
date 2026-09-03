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
import { List, GripHorizontal, Activity, ArrowLeft } from "lucide-react";
import AuthorizationMatrixPageLayout from "../../../components/DashboardModules/AuthorizationMatrix/AuthorizationMatrixPageLayout";
import { isRequired, isAlphaNumericChars, isMaxLength, isNumeric, isAlphabetic } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import { getAuthMenus, createAuthMenu, updateAuthMenu } from "../../../api/authorizationMatrixApi";
import { availableIcons } from "../../../utils/iconMap";

const AddMenu: React.FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { id } = useParams<{ id: string }>();
    const isEditMode = !!id;
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch<AppDispatch>();

    // Fetch menu to edit
    const { data: queryData, isFetching } = useQuery({
        queryKey: ["authMenus", isEditMode ? id : "all"],
        queryFn: () => getAuthMenus({ page: 1, limit: 1000 }), // get enough to find
        enabled: isEditMode,
    });

    const menuData = isEditMode && queryData?.data ? queryData.data.find((m: any) => m.id === parseInt(id!)) : null;

    const { values: formData, errors: fieldErrors, handleChange, validateAll, setFieldValue } = useForm({
        menuName: "",
        iconName: "",
        displayOrder: "1",
        isActive: "1"
    }, {
        menuName: [
            { check: isRequired, message: "Menu Name is required" },
            { check: isAlphaNumericChars, message: "Menu Name can only contain letters, numbers, spaces and basic punctuation" },
            { check: (val) => isMaxLength(val, 50), message: "Menu Name cannot exceed 50 characters" }
        ],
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
        if (isEditMode && menuData) {
            setFieldValue("menuName", menuData.menu_name);
            setFieldValue("iconName", menuData.icon_name || "");
            setFieldValue("displayOrder", menuData.display_order?.toString() || "1");
            setFieldValue("isActive", menuData.is_active?.toString() || "1");
        }
    }, [menuData, isEditMode]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateAll()) {
            toast.error("Please fix the errors in the form");
            return;
        }

        setLoading(true);
        try {
            const payload = {
                menu_name: formData.menuName,
                icon_name: formData.iconName || null,
                display_order: parseInt(formData.displayOrder),
                is_active: parseInt(formData.isActive)
            };

            if (isEditMode) {
                await updateAuthMenu(parseInt(id!), payload);
                toast.success("Menu updated successfully");
            } else {
                await createAuthMenu(payload);
                toast.success("Menu created successfully");
            }

            queryClient.invalidateQueries({ queryKey: ["authMenus"] });
            dispatch(fetchUserMenu());
            navigate("/auth-matrix/menus");
        } catch (error: any) {
            const msg = error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} menu`;
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthorizationMatrixPageLayout title="" isLoading={isFetching}>
            <div className="w-full max-w-4xl mx-auto">
                <FormLayout title={isEditMode ? "Edit Menu Group" : "Add New Menu Group"} width="w-full">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                        <FormInput
                            label="Menu Name"
                            name="menuName"
                            value={formData.menuName}
                            onChange={handleChange}
                            error={fieldErrors.menuName}
                            icon={List}
                            placeholder="e.g. User Management"
                            required
                        />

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
                            text={loading ? "Saving..." : (isEditMode ? "Update Menu" : "Save Menu")}
                            disabled={loading}
                            type="submit"
                        />
                        <Button 
                            text="Reset"
                            type="button" 
                            onClick={() => {
                                setFieldValue("menuName", "");
                                setFieldValue("iconName", "");
                                setFieldValue("displayOrder", "1");
                                setFieldValue("isActive", "1");
                            }}
                            className="bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:text-white dark:hover:bg-red-700 border-none"
                        />
                        <Button 
                            text="Back to List"
                            type="button" 
                            onClick={() => navigate("/auth-matrix/menus")} 
                            className="ml-auto bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-500 dark:text-white dark:hover:bg-gray-600 border-none"
                        />
                    </div>
                </form>
            </FormLayout>
            </div>
        </AuthorizationMatrixPageLayout>
    );
};

export default AddMenu;
