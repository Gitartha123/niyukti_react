import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import FormSelect from "../../../components/Forms/ForminputSelect";
import Button from "../../../components/Button/Button";
import { Type, Hash, List } from "lucide-react";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import { isRequired, isNumeric, isMaxLength } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import { updateManageAppInputField, getManageAppInputFieldById } from "../../../api/managedataApi";

const VALID_INPUT_TYPES = [
    "text",
    "number",
    "email",
    "date",
    "select",
    "radio",
    "checkbox",
    "textarea",
    "file"
];

const normalizeInputType = (type?: string | null): string => {
    if (!type) return "";
    const lower = type.toLowerCase().trim();
    if (lower === "textbox" || lower === "text") return "text";
    if (lower === "dropdown" || lower === "select") return "select";
    if (VALID_INPUT_TYPES.includes(lower)) return lower;
    return "";
};

const EditAppInputField: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(false);
    const [fieldName, setFieldName] = useState<string>("");

    // Try to get data from location state (passed from ManageAppInputField)
    const itemState = location.state as any;

    const { 
        values: formData, 
        errors: fieldErrors, 
        handleChange, 
        validateAll, 
        setFieldValue, 
        setBackendErrors, 
        resetForm 
    } = useForm({
        fieldlabel: "",
        fieldlength: "10",
        input_type: "",
        is_date: "0"
    }, {
        fieldlabel: [
            { check: isRequired, message: "Field Label is required" },
            { check: (val) => isMaxLength(val, 100), message: "Field Label cannot exceed 100 characters" }
        ],
        fieldlength: [
            { check: isRequired, message: "Field Length is required" },
            { check: isNumeric, message: "Field Length must be a number" },
            { check: (val) => parseInt(val, 10) > 0, message: "Field Length must be greater than 0" }
        ],
        input_type: [
            { check: isRequired, message: "Input Type is required" },
            { check: (val) => isMaxLength(val, 30), message: "Input Type cannot exceed 30 characters" }
        ]
    });

    // Populate data from location state or fetch from backend API
    useEffect(() => {
        if (itemState) {
            setFieldName(itemState.fieldname || "");
            setFieldValue("fieldlabel", itemState.fieldlabel || "", false);
            setFieldValue("fieldlength", itemState.fieldlength?.toString() || "10", false);
            setFieldValue("input_type", normalizeInputType(itemState.input_type), false);
            setFieldValue("is_date", (itemState.is_date === 1 || itemState.is_date === true || itemState.is_date === "1") ? "1" : "0", false);
        } else if (id) {
            setInitialLoading(true);
            getManageAppInputFieldById(id)
                .then((field: any) => {
                    if (field) {
                        setFieldName(field.fieldname || "");
                        setFieldValue("fieldlabel", field.fieldlabel || "", false);
                        setFieldValue("fieldlength", field.fieldlength?.toString() || "10", false);
                        setFieldValue("input_type", normalizeInputType(field.input_type), false);
                        setFieldValue("is_date", (field.is_date === 1 || field.is_date === true || field.is_date === "1") ? "1" : "0", false);
                    }
                })
                .catch((err) => {
                    console.error("Failed to load field details:", err);
                    toast.error("Failed to load application input field details");
                })
                .finally(() => {
                    setInitialLoading(false);
                });
        }
    }, [id]);

    const handleReset = () => {
        if (itemState) {
            setFieldValue("fieldlabel", itemState.fieldlabel || "", false);
            setFieldValue("fieldlength", itemState.fieldlength?.toString() || "10", false);
            setFieldValue("input_type", normalizeInputType(itemState.input_type), false);
            setFieldValue("is_date", (itemState.is_date === 1 || itemState.is_date === true || itemState.is_date === "1") ? "1" : "0", false);
        } else {
            resetForm();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateAll()) {
            return;
        }

        setLoading(true);

        try {
            const payload = {
                fieldlabel: formData.fieldlabel.trim(),
                fieldlength: parseInt(formData.fieldlength, 10),
                input_type: formData.input_type,
                is_date: formData.is_date === "1",
            };

            await updateManageAppInputField(id!, payload);
            queryClient.invalidateQueries({ queryKey: ['manage-app-input'] });
            toast.success("Application Input Field updated successfully!");
            navigate("/master-data/edit-input");
        } catch (err: any) {
            console.error("Update field error:", err);
            const backendMsg = err?.response?.data?.message || "Failed to update field";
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
        <MasterdataPageLayout isLoading={initialLoading}>
            <div className="w-full max-w-4xl mx-auto">
                <FormLayout
                    title="Edit Application Input Field"
                    subtitle="Update the information for this application input field."
                    width="w-full"
                >
                    <form noValidate className="space-y-6" onSubmit={handleSubmit}>
                        <p className="text-sm text-red-500 italic">* fields are mandatory</p>

                        {/* Field Name (Read-only reference) */}
                        {fieldName && (
                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                    Field Name (Code)
                                </label>
                                <div className="w-full px-4 py-2 border rounded-lg bg-gray-100 dark:bg-slate-700 dark:border-slate-600 text-gray-700 dark:text-gray-300 font-mono text-sm">
                                    {fieldName}
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                                label="Field Label"
                                name="fieldlabel"
                                placeholder="Enter Field Label"
                                icon={Type}
                                value={formData.fieldlabel}
                                onChange={handleChange}
                                required
                                error={fieldErrors.fieldlabel}
                            />

                            <FormInput
                                label="Field Length"
                                name="fieldlength"
                                type="number"
                                placeholder="Enter Field Length"
                                icon={Hash}
                                value={formData.fieldlength}
                                onChange={handleChange}
                                required
                                error={fieldErrors.fieldlength}
                                min="1"
                            />

                            <FormSelect
                                label="Input Type"
                                name="input_type"
                                icon={List}
                                value={formData.input_type}
                                onChange={handleChange}
                                required
                                error={fieldErrors.input_type}
                            >
                                <option value="">Select Input Type</option>
                                <option value="text">Text</option>
                                <option value="number">Number</option>
                                <option value="email">Email</option>
                                <option value="date">Date</option>
                                <option value="select">Select (Dropdown)</option>
                                <option value="radio">Radio</option>
                                <option value="checkbox">Checkbox</option>
                                <option value="textarea">Textarea</option>
                                <option value="file">File</option>
                            </FormSelect>

                            <div className="flex items-center h-full pt-6">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_date === "1"}
                                        onChange={(e) => setFieldValue("is_date", e.target.checked ? "1" : "0")}
                                        className="w-5 h-5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700"
                                    />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Is Date Field?
                                    </span>
                                </label>
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                            <Button
                                text={loading ? "Saving..." : "Save Changes"}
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
                                onClick={() => navigate("/master-data/edit-input")}
                                className="ml-auto bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-500 dark:text-white dark:hover:bg-gray-600 border-none"
                            />
                        </div>
                    </form>
                </FormLayout>
            </div>
        </MasterdataPageLayout>
    );
};

export default EditAppInputField;
