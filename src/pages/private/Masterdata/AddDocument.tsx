import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import Button from "../../../components/Button/Button";
import { FileText, Type } from "lucide-react";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import { isRequired, isAlphaNumericChars } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import { addDocument, updateDocument } from "../../../api/managedataApi";

const AddDocument: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const isEditMode = !!id;
    const [loading, setLoading] = useState(false);

    const { values: formData, errors: fieldErrors, handleChange, validateAll, setBackendErrors, resetForm } = useForm({
        docname: "",
        doc_display: ""
    }, {
        docname: [
            { check: isRequired, message: "Document Name is required" },
            { check: (val) => isAlphaNumericChars(val), message: "Document Name contains invalid characters" }
        ],
        doc_display: [
            { check: isRequired, message: "Document Display Name is required" }
        ]
    });

    useEffect(() => {
        if (isEditMode && location.state) {
            const item = location.state as any;
            handleChange({ target: { name: 'docname', value: item.docname || item.documentName } } as any);
            handleChange({ target: { name: 'doc_display', value: item.doc_display || item.documentDisplayName } } as any);
        }
    }, [isEditMode, location.state]);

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
            if (isEditMode && id) {
                await updateDocument(id, {
                    docname: formData.docname,
                    doc_display: formData.doc_display
                });
                toast.success("Document updated successfully!");
            } else {
                await addDocument({
                    docname: formData.docname,
                    doc_display: formData.doc_display
                });
                toast.success("Document inserted successfully!");
            }
            resetForm();
            navigate("/master-data/documents");
        } catch (err: any) {
            console.error(err);
            const backendMsg = err?.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'insert'} document`;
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
                    title={isEditMode ? "Edit Document" : "Document Details"}
                    subtitle={isEditMode ? "Update the information for the document." : "Enter the information for the new document."}
                    width="w-full"
                >
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <p className="text-sm text-red-500 italic">* fields are mandatory</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                                label="Document Name"
                                name="docname"
                                placeholder="Document Name"
                                icon={Type}
                                value={formData.docname}
                                onChange={handleChange}
                                required
                                error={fieldErrors.docname}
                            />

                            <FormInput
                                label="Document Display Name"
                                name="doc_display"
                                placeholder="Document Display Name"
                                icon={FileText}
                                value={formData.doc_display}
                                onChange={handleChange}
                                required
                                error={fieldErrors.doc_display}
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
                                onClick={() => navigate("/master-data/documents")}
                                className="ml-auto bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-500 dark:text-white dark:hover:bg-gray-600 border-none"
                            />
                        </div>
                    </form>
                </FormLayout>
            </div>
        </MasterdataPageLayout>
    );
};

export default AddDocument;
