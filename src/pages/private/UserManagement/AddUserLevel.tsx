import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUp, RotateCcw} from 'lucide-react';
import Button from '../../../components/Button/Button';
import FormInput from '../../../components/Forms/ForminputText';
import FormLayout from '../../../components/Common/formLayout';
import UserManagementPageLayout from '../../../components/DashboardModules/UserManagement/UserManagementPageLayout';
import { useForm } from '../../../hooks/useForm';
import { isRequired, isAlphaNumeric } from '../../../utils/validation';
import { toast } from 'react-toastify';
import { addUserLevel } from '../../../api/userManagementApi';

const AddUserLevel: React.FC = () => {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { values: formData, errors: fieldErrors, handleChange, validateAll, setBackendErrors, resetForm } = useForm({
        level_name: ""
    }, {
        level_name: [
            { check: isRequired, message: "Level Name is required" },
            { check: isAlphaNumeric, message: "Level Name can only contain letters, numbers, and spaces" }
        ]
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateAll()) {
            return;
        }

        setIsSubmitting(true);

        try {
            await addUserLevel({ level_name: formData.level_name });
            toast.success('User level created successfully!');
            
            // Navigate back to the list on success
            navigate('/users/levels');
        } catch (err: any) {
            const backendMsg = err?.response?.data?.message || err.message || 'Failed to add user level';
            const backendFieldErrors = err?.response?.data?.fieldErrors;

            if (backendFieldErrors) {
                setBackendErrors(backendFieldErrors);
            } else {
                console.error(backendMsg);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReset = () => {
        resetForm();
    };

    return (
        <UserManagementPageLayout title="" isLoading={false}>
            <div className="max-w-2xl mx-auto">
                <FormLayout
                    title="User Level Details"
                    subtitle="Enter the information for the new user level."
                    width="w-full"
                >
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <FormInput
                                label="Level Name"
                                name="level_name"
                                placeholder="User Level Name"
                                value={formData.level_name}
                                onChange={handleChange}
                                error={fieldErrors.level_name}
                                required
                            />
                        </div>

                        <div className="flex gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2"
                            >
                                <ArrowUp className="w-4 h-4" />
                                {isSubmitting ? 'Inserting...' : 'Insert'}
                            </Button>
                            
                            <Button
                                type="button"
                                onClick={handleReset}
                                disabled={isSubmitting}
                                className="flex-1 bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2"
                            >
                                <RotateCcw className="w-4 h-4" />
                                Reset
                            </Button>
                        </div>
                    </form>
                </FormLayout>
            </div>
        </UserManagementPageLayout>
    );
};

export default AddUserLevel;
