import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import Button from "../../../components/Button/Button";
import { useDispatch } from "react-redux";
import { fetchUserMenu } from "../../../redux/slices/menuSlice";
import { fetchCurrentUser } from "../../../redux/slices/authSlice";
import { type AppDispatch } from "../../../redux/store";
import { Link as LinkIcon, FileText, ArrowLeft } from "lucide-react";
import AuthorizationMatrixPageLayout from "../../../components/DashboardModules/AuthorizationMatrix/AuthorizationMatrixPageLayout";
import { isRequired, isAlphaNumericChars, isMaxLength } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import { getAuthRoutes, createAuthRoute, updateAuthRoute } from "../../../api/authorizationMatrixApi";

const AddAuthRoute: React.FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { id } = useParams<{ id: string }>();
    const isEditMode = !!id;
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch<AppDispatch>();

    // Fetch route to edit
    const { data: queryData, isFetching } = useQuery({
        queryKey: ["authRoutes", isEditMode ? id : "all"],
        queryFn: () => getAuthRoutes({ page: 1, limit: 1000 }), // get enough to find
        enabled: isEditMode,
    });

    const routeData = isEditMode && queryData?.data ? queryData.data.find((r: any) => r.id === parseInt(id!)) : null;

    const { values: formData, errors: fieldErrors, handleChange, validateAll, setFieldValue } = useForm({
        routePath: "",
        description: "",
        requiresAuth: true
    }, {
        routePath: [
            { check: isRequired, message: "Route Path is required" },
            { check: (val) => isMaxLength(val, 255), message: "Route Path cannot exceed 255 characters" }
        ],
        description: [
            { check: (val) => val === "" || isAlphaNumericChars(val), message: "Description contains invalid characters" },
            { check: (val) => isMaxLength(val, 255), message: "Description cannot exceed 255 characters" }
        ]
    });

    useEffect(() => {
        if (isEditMode && routeData) {
            setFieldValue("routePath", routeData.route_path);
            setFieldValue("description", routeData.description || "");
            setFieldValue("requiresAuth", routeData.requires_auth === 1);
        }
    }, [routeData, isEditMode]);

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFieldValue("requiresAuth", e.target.checked);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateAll()) {
            toast.error("Please fix the errors in the form");
            return;
        }

        setLoading(true);
        try {
            const payload = {
                route_path: formData.routePath,
                description: formData.description || null,
                requires_auth: formData.requiresAuth ? 1 : 0
            };

            if (isEditMode) {
                await updateAuthRoute(parseInt(id!), payload);
                toast.success("Route updated successfully");
            } else {
                await createAuthRoute(payload);
                toast.success("Route created successfully");
            }

            queryClient.invalidateQueries({ queryKey: ["authRoutes"] });
            dispatch(fetchUserMenu());
            dispatch(fetchCurrentUser());
            navigate("/auth-matrix/routes");
        } catch (error: any) {
            const msg = error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} route`;
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthorizationMatrixPageLayout title="" isLoading={isFetching}>
            <div className="w-full max-w-4xl mx-auto">
                <FormLayout title={isEditMode ? "Edit Protected Route" : "Add New Protected Route"} width="w-full">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                        <FormInput
                            label="Route Path"
                            name="routePath"
                            value={formData.routePath}
                            onChange={handleChange}
                            error={fieldErrors.routePath}
                            icon={LinkIcon}
                            placeholder="e.g. /onboarding/add"
                            required
                        />

                        <FormInput
                            label="Description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            error={fieldErrors.description}
                            icon={FileText}
                            placeholder="Brief description of the route's purpose"
                        />

                        <div className="flex items-center md:col-span-2 pt-2">
                            <input
                                type="checkbox"
                                id="requiresAuth"
                                name="requiresAuth"
                                checked={formData.requiresAuth}
                                onChange={handleCheckboxChange}
                                className="w-4 h-4 text-indigo-600 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 rounded focus:ring-indigo-500 transition-colors"
                            />
                            <label htmlFor="requiresAuth" className="ml-2 text-sm font-medium text-slate-700 dark:text-slate-300 select-none cursor-pointer">
                                Requires Authentication & Permissions
                            </label>
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                        <Button 
                            text={loading ? "Saving..." : (isEditMode ? "Update Route" : "Save Route")}
                            disabled={loading}
                            type="submit"
                        />
                        <Button 
                            text="Reset"
                            type="button" 
                            onClick={() => {
                                setFieldValue("routePath", "");
                                setFieldValue("description", "");
                                setFieldValue("requiresAuth", true);
                            }}
                            className="bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:text-white dark:hover:bg-red-700 border-none"
                        />
                        <Button 
                            text="Back to List"
                            type="button" 
                            onClick={() => navigate("/auth-matrix/routes")} 
                            className="ml-auto bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-500 dark:text-white dark:hover:bg-gray-600 border-none"
                        />
                    </div>
                </form>
            </FormLayout>
            </div>
        </AuthorizationMatrixPageLayout>
    );
};

export default AddAuthRoute;
