import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useQueryClient } from "@tanstack/react-query";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import Button from "../../../components/Button/Button";
import { List } from "lucide-react";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import { isRequired } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import { addReservationCategory, updateReservationCategory } from "../../../api/managedataApi";

const AddReservationCategory: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryClient = useQueryClient();
    const { id } = useParams();
    const isEditMode = !!id;
    const [loading, setLoading] = useState(false);
    const office_id = useSelector((state: any) => state.auth.user?.office_id);

    const { values: formData, errors: fieldErrors, handleChange, validateAll, setBackendErrors, resetForm } = useForm({
        category: ""
    }, {
        category: [
            { check: isRequired, message: "Category is required" }
        ]
    });

    useEffect(() => {
        if (isEditMode && location.state) {
            const item = location.state as any;
            handleChange({ target: { name: 'category', value: item.category } } as any);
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
            const effectiveOfficeId = location.state?.office_id !== undefined && location.state?.office_id !== null
                ? location.state.office_id 
                : (Number(office_id) >= 0 ? office_id : 0);

            if (isEditMode && id) {
                await updateReservationCategory(id, {
                    category: formData.category,
                    office_id: effectiveOfficeId
                });
                toast.success("Reservation Category updated successfully!");
            } else {
                await addReservationCategory({
                    category: formData.category,
                    office_id: effectiveOfficeId
                });
                toast.success("Reservation Category inserted successfully!");
            }
            queryClient.invalidateQueries({ queryKey: ['manage-reservation'] });
            resetForm();
            navigate("/master-data/reservation");
        } catch (err: any) {
            console.error(err);
            const backendMsg = err?.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'insert'} category`;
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
                    title={isEditMode ? "Edit Reservation Category" : "Reservation Category Details"}
                    subtitle={isEditMode ? "Update the information for the reservation category." : "Enter the information for the new reservation category."}
                    width="w-full"
                >
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <p className="text-sm text-red-500 italic">* fields are mandatory</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                                label="Category"
                                name="category"
                                placeholder="Category"
                                icon={List}
                                value={formData.category}
                                onChange={handleChange}
                                required
                                error={fieldErrors.category}
                            />
                        </div>

                        <div className="flex gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                            <Button
                                text={loading ? (isEditMode ? "Updating..." : "Inserting...") : (isEditMode ? "Update" : "Insert")}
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
                                onClick={() => navigate("/master-data/reservation")}
                                className="ml-auto bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-500 dark:text-white dark:hover:bg-gray-600 border-none"
                            />
                        </div>
                    </form>
                </FormLayout>
            </div>
        </MasterdataPageLayout>
    );
};

export default AddReservationCategory;
