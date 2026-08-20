import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import FormSelect from "../../../components/Forms/ForminputSelect";
import Button from "../../../components/Button/Button";
import { Building, User, Shield, Lock, UserCircle, Briefcase, Phone, Mail } from "lucide-react";
import UserManagementPageLayout from "../../../components/DashboardModules/UserManagement/UserManagementPageLayout";
import { isRequired, isAlphaNumericStrict, isMaxLength, isValidPhone, isValidEmail } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import { addDepartmentUser } from "../../../api/userManagementApi";

const AddDepartmentUser: React.FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);

    // TODO: Replace with actual API calls to fetch offices and user levels
    const officeList: any[] = [];
    const userLevelList: any[] = [];

    const { values: formData, errors: fieldErrors, handleChange, validateAll, setBackendErrors, resetForm } = useForm({
        office: "",
        user_name: "",
        user_level: "",
        access_key: "",
        reaccess_key: "",
        name: "",
        designation: "",
        mobile_no: "",
        email: ""
    }, {
        office: [
            { check: isRequired, message: "Please select an Office" }
        ],
        user_name: [
            { check: isRequired, message: "System Generated User Name is required" },
            { check: isAlphaNumericStrict, message: "User Name can only contain letters and numbers" }
        ],
        user_level: [
            { check: isRequired, message: "Please select a User Level" }
        ],
        access_key: [
            { check: isRequired, message: "Password is required" },
            { check: (val) => val.length >= 8, message: "Password must be at least 8 characters" }
        ],
        reaccess_key: [
            { check: isRequired, message: "Please retype your password" },
            { check: (val, allValues) => val === allValues.access_key, message: "Passwords do not match" }
        ],
        name: [
            { check: isRequired, message: "Name is required" },
            { check: (val) => isMaxLength(val, 50), message: "Name cannot exceed 50 characters" }
        ],
        designation: [
            { check: isRequired, message: "Designation is required" },
            { check: (val) => isMaxLength(val, 50), message: "Designation cannot exceed 50 characters" }
        ],
        mobile_no: [
            { check: isRequired, message: "Mobile Number is required" },
            { check: isValidPhone, message: "Mobile Number must be 10 digits" }
        ],
        email: [
            { check: isRequired, message: "Email is required" },
            { check: isValidEmail, message: "Please enter a valid email address" },
            { check: (val) => isMaxLength(val, 50), message: "Email cannot exceed 50 characters" }
        ]
    });

    const handleReset = () => {
        resetForm();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateAll()) {
            toast.error("Please fix the validation errors");
            return;
        }

        setLoading(true);

        try {
            await addDepartmentUser(formData);
            queryClient.invalidateQueries({ queryKey: ['manageDepartmentUser'] });
            toast.success("User created successfully!");
            resetForm();
            navigate("/users/department");
        } catch (err: any) {
            console.error(err);
            const backendMsg = err?.response?.data?.message || "Failed to create user";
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
        <UserManagementPageLayout title="" isLoading={false}>
            <div className="w-full max-w-4xl mx-auto">
                <FormLayout 
                    title="User Details"
                    subtitle="Enter the information for the new department user."
                    width="w-full"
                >
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <p className="text-sm text-red-500 italic">* fields are mandatory</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormSelect
                                label="Office Name"
                                name="office"
                                icon={Building}
                                value={formData.office}
                                onChange={handleChange}
                                required
                                error={fieldErrors.office}
                            >
                                <option value="" disabled>Select an Office</option>
                                {officeList?.map((office: any) => (
                                    <option key={office.id} value={office.id}>
                                        {office.name}
                                    </option>
                                ))}
                            </FormSelect>

                            <FormInput
                                label="System Generated User Name"
                                name="user_name"
                                placeholder="User Name"
                                icon={User}
                                value={formData.user_name}
                                onChange={handleChange}
                                required
                                error={fieldErrors.user_name}
                            />

                            <FormSelect
                                label="Select User Level"
                                name="user_level"
                                icon={Shield}
                                value={formData.user_level}
                                onChange={handleChange}
                                required
                                error={fieldErrors.user_level}
                            >
                                <option value="" disabled>Select a User Level</option>
                                {userLevelList?.map((level: any) => (
                                    <option key={level.id} value={level.id}>
                                        {level.name}
                                    </option>
                                ))}
                            </FormSelect>

                            {/* Empty div for grid alignment if needed, or place Name here. Let's group them nicely */}
                            <FormInput
                                label="Name"
                                name="name"
                                placeholder="Enter Your Name"
                                icon={UserCircle}
                                value={formData.name}
                                onChange={handleChange}
                                required
                                error={fieldErrors.name}
                            />

                            <FormInput
                                label="Password"
                                name="access_key"
                                type="password"
                                placeholder="Type Your Password"
                                icon={Lock}
                                value={formData.access_key}
                                onChange={handleChange}
                                required
                                error={fieldErrors.access_key}
                            />

                            <FormInput
                                label="Retype Password"
                                name="reaccess_key"
                                type="password"
                                placeholder="Retype Your Password"
                                icon={Lock}
                                value={formData.reaccess_key}
                                onChange={handleChange}
                                required
                                error={fieldErrors.reaccess_key}
                            />

                            <FormInput
                                label="Designation"
                                name="designation"
                                placeholder="Enter Your Designation"
                                icon={Briefcase}
                                value={formData.designation}
                                onChange={handleChange}
                                required
                                error={fieldErrors.designation}
                            />

                            <FormInput
                                label="Mobile No"
                                name="mobile_no"
                                placeholder="Enter Your Mobile Number"
                                icon={Phone}
                                maxLength={10}
                                value={formData.mobile_no}
                                onChange={handleChange}
                                required
                                error={fieldErrors.mobile_no}
                            />

                            <FormInput
                                label="E Mail"
                                name="email"
                                placeholder="Enter Your Email"
                                icon={Mail}
                                maxLength={50}
                                value={formData.email}
                                onChange={handleChange}
                                required
                                error={fieldErrors.email}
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
                                onClick={() => navigate("/users/department")}
                                className="ml-auto bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-500 dark:text-white dark:hover:bg-gray-600 border-none"
                            />
                        </div>
                    </form>
                </FormLayout>
            </div>
        </UserManagementPageLayout>
    );
};

export default AddDepartmentUser;
