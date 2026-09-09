import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getPosts, addRejectionGround, updateRejectionGround } from "../../../api/managedataApi";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import FormSelect from "../../../components/Forms/ForminputSelect";
import Button from "../../../components/Button/Button";
import { FileWarning, Briefcase } from "lucide-react";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import { isRequired, isNumeric, isMaxLength, isAlphaNumericChars } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";

const AddRejectionGround: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const isEditMode = !!id;
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);
    const office_id = useSelector((state: any) => state.auth.user?.office_id);

    const { data: posts, isLoading: isLoadingPosts } = useQuery({
        queryKey: ['posts', office_id],
        queryFn: () => getPosts(office_id)
    });

    const { values: formData, errors: fieldErrors, handleChange, validateAll, setBackendErrors, resetForm } = useForm({
        post_code: "",
        ground: ""
    }, {
        post_code: [
            { check: isRequired, message: "Please select a Post" },
            { check: isNumeric, message: "Post code must be a number" },
            { check: (val) => isMaxLength(val, 12), message: "Post code cannot exceed 12 characters" }
        ],
        ground: [
            { check: isRequired, message: "Application Rejection Ground is required" },
            { check: isAlphaNumericChars, message: "Rejection Ground contains invalid characters" },
            { check: (val) => isMaxLength(val, 200), message: "Rejection Ground cannot exceed 200 characters" }
        ]
    });

    useEffect(() => {
        if (isEditMode && location.state) {
            const item = location.state as any;
            handleChange({ target: { name: 'post_code', value: item.postCode || item.post_code } } as any);
            handleChange({ target: { name: 'ground', value: item.rejectionGroundAction || item.ground } } as any);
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
                await updateRejectionGround(id, {
                    ...formData,
                    office_id: office_id
                });
                toast.success("Rejection Ground updated successfully!");
            } else {
                await addRejectionGround({
                    ...formData,
                    office_id: office_id
                });
                toast.success("Rejection Ground inserted successfully!");
            }
            queryClient.invalidateQueries({ queryKey: ['manage-rejection-ground'] });
            resetForm();
            navigate("/master-data/rejection");
        } catch (err: any) {
            console.error(err);
            const backendMsg = err?.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'insert'} rejection ground`;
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
                    title={isEditMode ? "Edit Rejection Ground" : "Rejection Ground Details"}
                    subtitle={isEditMode ? "Update the information for the rejection ground." : "Enter the information for the new rejection ground."}
                    width="w-full"
                >
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <p className="text-sm text-red-500 italic">* fields are mandatory</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormSelect
                                label="Select a Post"
                                name="post_code"
                                icon={Briefcase}
                                value={formData.post_code}
                                onChange={handleChange}
                                required
                                error={fieldErrors.post_code}
                            >
                                <option value="" disabled>{isLoadingPosts ? "Loading..." : "Select a Post"}</option>
                                {posts?.map((post: any) => (
                                    <option key={post.post_code} value={post.post_code}>
                                        {post.post_name} (ID: {post.post_code})
                                    </option>
                                ))}
                            </FormSelect>

                            <FormInput
                                label="Application Rejection Ground"
                                name="ground"
                                placeholder="Application Rejection Ground"
                                icon={FileWarning}
                                value={formData.ground}
                                onChange={handleChange}
                                required
                                error={fieldErrors.ground}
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
                                onClick={() => navigate("/master-data/rejection")}
                                className="ml-auto bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-500 dark:text-white dark:hover:bg-gray-600 border-none"
                            />
                        </div>
                    </form>
                </FormLayout>
            </div>
        </MasterdataPageLayout>
    );
};

export default AddRejectionGround;
