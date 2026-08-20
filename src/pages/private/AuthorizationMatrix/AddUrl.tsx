import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import FormMultiSelect from "../../../components/Forms/FormMultiSelect";
import Button from "../../../components/Button/Button";
import { addManageUrl, getMenuItems } from "../../../api/authorizationMatrixApi";
import { Link, FileText, Settings, LayoutList } from "lucide-react";
import AuthorizationMatrixPageLayout from "../../../components/DashboardModules/AuthorizationMatrix/AuthorizationMatrixPageLayout";
import { isRequired } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";

const AddUrl: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [menuItems, setMenuItems] = useState<any[]>([]);

    const { values: formData, errors: fieldErrors, handleChange, setFieldValue, validateAll, setBackendErrors, resetForm } = useForm({
        controller_name: "",
        controller_desc: "",
        function_name: "",
        function_desc: "",
        menu_item: [] as string[]
    }, {
        controller_name: [{ check: isRequired, message: "This field is required" }],
        controller_desc: [{ check: isRequired, message: "This field is required" }],
        function_name: [{ check: isRequired, message: "This field is required" }],
        function_desc: [{ check: isRequired, message: "This field is required" }],
        menu_item: [{ check: (val) => val && val.length > 0, message: "Please select at least one menu item" }]
    });

    React.useEffect(() => {
        const fetchMenu = async () => {
            try {
                const data = await getMenuItems();
                setMenuItems(data);
            } catch (error) {
                console.error("Failed to load menu items", error);
            } finally {
                setLoadingData(false);
            }
        };
        fetchMenu();
    }, []);

    const handleReset = () => {
        resetForm();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateAll()) {
            return;
        }

        setLoading(true);

        try {
            await addManageUrl(formData);
            toast.success("User Level URL added successfully!");
            resetForm();
            navigate("/auth-matrix/urls");
        } catch (err: any) {
            console.error(err);
            const backendMsg = err?.response?.data?.message || "Failed to add user level URL";
            const backendFieldErrors = err?.response?.data?.fieldErrors;

            if (backendFieldErrors) {
                setBackendErrors(backendFieldErrors);
                toast.error(backendMsg === "Validation failed" ? "Please fix the errors below" : backendMsg);
            } else {
                toast.error(backendMsg);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthorizationMatrixPageLayout isLoading={false}>
            <div className="w-full max-w-4xl mx-auto">
                <FormLayout
                    title="User Level URL Details"
                    subtitle="Enter the information for the new URL routing."
                    width="w-full"
                >
                    {loadingData ? (
                        <div className="flex justify-center p-8">Loading form...</div>
                    ) : (
                        <form className="space-y-6" onSubmit={handleSubmit}>
                            <p className="text-sm text-red-500 italic">* fields are mandatory</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormInput
                                    label="Controller Name"
                                    name="controller_name"
                                    placeholder="e.g. users"
                                    icon={Settings}
                                    value={formData.controller_name}
                                    onChange={handleChange}
                                    required
                                    error={fieldErrors.controller_name}
                                />

                                <FormInput
                                    label="Function Name"
                                    name="function_name"
                                    placeholder="e.g. index"
                                    icon={Link}
                                    value={formData.function_name}
                                    onChange={handleChange}
                                    required
                                    error={fieldErrors.function_name}
                                />

                                <FormInput
                                    label="Controller Description"
                                    name="controller_desc"
                                    placeholder="Description of the controller"
                                    icon={FileText}
                                    value={formData.controller_desc}
                                    onChange={handleChange}
                                    required
                                    error={fieldErrors.controller_desc}
                                />

                                <FormInput
                                    label="Function Description"
                                    name="function_desc"
                                    placeholder="Description of the function"
                                    icon={FileText}
                                    value={formData.function_desc}
                                    onChange={handleChange}
                                    required
                                    error={fieldErrors.function_desc}
                                />

                                <div className="md:col-span-2">
                                    <FormMultiSelect
                                        label="Menu Item"
                                        icon={LayoutList}
                                        options={menuItems.map((item: any) => ({
                                            label: item.menu_text,
                                            value: item.menu_id?.toString() || item.menu_id
                                        }))}
                                        selectedValues={formData.menu_item}
                                        onChange={(values) => {
                                            setFieldValue("menu_item", values as string[]);
                                        }}
                                        required
                                        error={fieldErrors.menu_item}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                                <Button
                                    text={loading ? "Inserting..." : "Insert"}
                                    disabled={loading}
                                    type="submit"
                                />
                                <Button
                                    text="Reset"
                                    type="button"
                                    onClick={handleReset}
                                    className="bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:text-white dark:hover:bg-red-700 border-none"
                                />
                                <Button
                                    text="Back to List"
                                    type="button"
                                    onClick={() => navigate("/auth-matrix/urls")}
                                    className="ml-auto"
                                />
                            </div>
                        </form>
                    )}
                </FormLayout>
            </div>
        </AuthorizationMatrixPageLayout>
    );
};

export default AddUrl;
