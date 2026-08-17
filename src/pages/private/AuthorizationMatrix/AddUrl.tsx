import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import FormMultiSelect from "../../../components/Forms/FormMultiSelect";
import Button from "../../../components/Button/Button";
import { addManageUrl, getMenuItems } from "../../../api/authorizationMatrixApi";
import { Link, FileText, Settings, LayoutList } from "lucide-react";
import AuthorizationMatrixPageLayout from "../../../components/DashboardModules/AuthorizationMatrix/AuthorizationMatrixPageLayout";
import { isRequired, validateField } from "../../../utils/validation";

const AddUrl: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [success, setSuccess] = useState(false);

    const [loadingData, setLoadingData] = useState(true);
    const [menuItems, setMenuItems] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        controller_name: "",
        controller_desc: "",
        function_name: "",
        function_desc: "",
        menu_item: [] as string[]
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === "select-multiple") {
            const options = Array.from((e.target as HTMLSelectElement).selectedOptions);
            const selectedValues = options.map(opt => opt.value);
            setFormData(prev => ({
                ...prev,
                [name]: selectedValues
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }

        if (fieldErrors[name]) {
            setFieldErrors(prev => ({ ...prev, [name]: "" }));
        }
    };

    const handleReset = () => {
        setFormData({
            controller_name: "",
            controller_desc: "",
            function_name: "",
            function_desc: "",
            menu_item: [] as string[]
        });
        setError("");
        setFieldErrors({});
        setSuccess(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess(false);
        setFieldErrors({});

        const errors: Record<string, string> = {};
        const req = { check: isRequired, message: "This field is required" };

        const cNameError = validateField(formData.controller_name, [req]);
        if (cNameError) errors.controller_name = cNameError;

        const fNameError = validateField(formData.function_name, [req]);
        if (fNameError) errors.function_name = fNameError;

        const cDescError = validateField(formData.controller_desc, [req]);
        if (cDescError) errors.controller_desc = cDescError;

        const fDescError = validateField(formData.function_desc, [req]);
        if (fDescError) errors.function_desc = fDescError;

        if (formData.menu_item.length === 0) {
            errors.menu_item = "Please select at least one menu item";
        }

        if (Object.keys(errors).length > 0) {
            setFieldErrors(errors);
            return;
        }

        setLoading(true);

        try {
            await addManageUrl(formData);
            setSuccess(true);
            // Optionally clear the form or navigate back
            // handleReset();
            // navigate("/auth-matrix/urls");
        } catch (err: any) {
            console.error(err);
            const backendMsg = err?.response?.data?.message || "Failed to add user level URL";
            const backendFieldErrors = err?.response?.data?.fieldErrors;

            if (backendFieldErrors) {
                setFieldErrors(backendFieldErrors);
                setError(backendMsg === "Validation failed" ? "Please fix the errors below" : backendMsg);
            } else {
                setError(backendMsg);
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
                            {error && (
                                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
                                    <span className="block sm:inline">{error}</span>
                                </div>
                            )}

                            {success && (
                                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative">
                                    <span className="block sm:inline">User Level URL added successfully!</span>
                                </div>
                            )}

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
                                            setFormData(prev => ({ ...prev, menu_item: values as string[] }));
                                            if (fieldErrors.menu_item) setFieldErrors(prev => ({ ...prev, menu_item: "" }));
                                        }}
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
                                    className="bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 border-none"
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
