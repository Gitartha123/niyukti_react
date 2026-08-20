import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import Button from "../../../components/Button/Button";
import { Type, PenTool } from "lucide-react";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import { isRequired, isMaxLength, isAlphaDash, isAlphaNumericChars } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import { addQualification } from "../../../api/managedataApi";

const AddQualification: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const { values: formData, errors: fieldErrors, handleChange, validateAll, setBackendErrors, resetForm } = useForm({
        q_name: "",
        q_displayname: ""
    }, {
        q_name: [
            { check: isRequired, message: "Qualification Name is required" },
            { check: (val) => isAlphaDash(val), message: "Qualification Name can only contain letters, numbers, underscores, and dashes" },
            { check: (val) => isMaxLength(val, 20), message: "Qualification Name cannot exceed 20 characters" }
        ],
        q_displayname: [
            { check: isRequired, message: "Qualification Display Name is required" },
            { check: (val) => isAlphaNumericChars(val), message: "Qualification Display Name contains invalid characters" },
            { check: (val) => isMaxLength(val, 70), message: "Qualification Display Name cannot exceed 70 characters" }
        ]
    });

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
            // Actual API Call
            await addQualification({
                q_name: formData.q_name,
                q_displayname: formData.q_displayname
            });
            toast.success("Qualification inserted successfully!");
            resetForm();
            navigate("/master-data/qualifications");
        } catch (err: any) {
            console.error(err);
            const backendMsg = err?.response?.data?.message || "Failed to insert qualification";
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
        <MasterdataPageLayout isLoading={false}>
            <div className="w-full max-w-4xl mx-auto">
                <FormLayout
                    title="Qualification Details"
                    subtitle="Enter the information for the new qualification."
                    width="w-full"
                >
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <p className="text-sm text-red-500 italic">* fields are mandatory</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                                label="Qualification Name"
                                name="q_name"
                                placeholder="Qualification Name"
                                icon={Type}
                                value={formData.q_name}
                                onChange={handleChange}
                                required
                                error={fieldErrors.q_name}
                            />

                            <FormInput
                                label="Qualification Display Name"
                                name="q_displayname"
                                placeholder="Qualification Display Name"
                                icon={PenTool}
                                value={formData.q_displayname}
                                onChange={handleChange}
                                required
                                error={fieldErrors.q_displayname}
                            />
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
                                onClick={() => navigate("/master-data/qualifications")}
                                className="ml-auto bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-500 dark:text-white dark:hover:bg-gray-600 border-none"
                            />
                        </div>
                    </form>
                </FormLayout>
            </div>
        </MasterdataPageLayout>
    );
};

export default AddQualification;
