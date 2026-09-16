import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import FormSelect from "../../../components/Forms/ForminputSelect";
import Button from "../../../components/Button/Button";
import { Building, User, Shield, Lock, UserCircle, Briefcase, Phone, Mail } from "lucide-react";
import UserManagementPageLayout from "../../../components/DashboardModules/UserManagement/UserManagementPageLayout";
import { isRequired, isAlphaNumericStrict, isMaxLength, isValidPhone, isValidEmail } from "../../../utils/validation";
import { strongPasswordRules } from "../../../utils/passwordPolicy";
import PasswordPolicyTooltip from "../../../components/Common/PasswordPolicyTooltip";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import { addDepartmentUser, updateDepartmentUser, getOffices, getUserLevels, generateUserName, getDepartmentUserById } from "../../../api/userManagementApi";

const AddDepartmentUser: React.FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { id } = useParams<{ id: string }>();
    const isEditMode = !!id;
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(false);
    
    const userOfficeId = useSelector((state: any) => state.auth.user?.office_id);
    const loggedInUserLevel = useSelector((state: any) => state.auth.user?.user_level);

    const [officeList, setOfficeList] = useState<any[]>([]);
    const [userLevelList, setUserLevelList] = useState<any[]>([]);
    const [currentUserOffice, setCurrentUserOffice] = useState<any>(null);
    const [currentUserLevel, setCurrentUserLevel] = useState<any>(null);
    const [userOriginalData, setUserOriginalData] = useState<any>(null);

    const isSystemAdmin = loggedInUserLevel === 1;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [offices, levels] = await Promise.all([
                    getOffices(userOfficeId),
                    getUserLevels(userOfficeId, loggedInUserLevel)
                ]);
                let filteredOffices = offices;
                if (isSystemAdmin && !isEditMode) {
                    if (filteredOffices.length > 0) {
                        const defaultOfficeId = filteredOffices[0].office_id;
                        setFieldValue("office", defaultOfficeId.toString());
                        try {
                            const response = await generateUserName(defaultOfficeId);
                            setFieldValue("user_name", response.username);
                        } catch (err) {
                            console.error("Failed to auto-generate username:", err);
                        }
                    }
                }
                setOfficeList(filteredOffices);

                let filteredLevels = levels;
                if (isSystemAdmin && !isEditMode) {
                    filteredLevels = levels.filter((l: any) => l.level_id === 2 || l.level_id === 3);
                }
                setUserLevelList(filteredLevels);
            } catch (error) {
                console.error("Failed to fetch form data", error);
                toast.error("Failed to load form data");
            }
        };
        fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userOfficeId, loggedInUserLevel, isSystemAdmin, isEditMode]);

    // Fetch existing user data in edit mode
    useEffect(() => {
        if (!isEditMode || !id) return;
        const fetchUserData = async () => {
            setInitialLoading(true);
            try {
                let user: any = null;
                try {
                    user = await getDepartmentUserById(id);
                } catch (apiErr: any) {
                    if (apiErr?.response?.status === 404) {
                        const { getManageDepartmentUserData } = await import("../../../api/userManagementApi");
                        const result = await getManageDepartmentUserData({ page: 1, limit: 1000 });
                        const found = result.data.find((u: any) => String(u.userId) === id);
                        if (found) {
                            user = {
                                user_id: found.userId,
                                username: found.userName,
                                name: found.name,
                                designation: found.designation === "N/A" ? "" : found.designation,
                                mobile: found.mobileNo === "N/A" ? "" : found.mobileNo,
                                email: found.email || "",
                                office_code: found.officeName,
                                levelDetails: { level_name: found.userLevel }
                            };
                            const matchedOff = officeList.find((o: any) => o.office_code === found.officeName || o.office_name === found.officeName);
                            if (matchedOff) {
                                user.office_id = matchedOff.office_id;
                            } else if (found.officeName === "ASNIC") {
                                user.office_id = -1;
                            }
                            const matchedLvl = userLevelList.find((l: any) => l.level_name === found.userLevel);
                            if (matchedLvl) {
                                user.user_level = matchedLvl.level_id;
                            } else if (found.userLevel === "NIC Admin") {
                                user.user_level = 0;
                            }
                        }
                    } else {
                        throw apiErr;
                    }
                }

                if (user) {
                    setUserOriginalData(user);
                    setFieldValue("office", user.office_id !== undefined && user.office_id !== null ? String(user.office_id) : "");
                    setFieldValue("user_name", user.username || "");
                    setFieldValue("user_level", user.user_level !== undefined && user.user_level !== null ? String(user.user_level) : "");
                    setFieldValue("name", user.name || "");
                    setFieldValue("designation", user.designation || "");
                    setFieldValue("mobile_no", user.mobile || "");
                    setFieldValue("email", user.email || "");

                    if (user.office_id === -1) {
                        setCurrentUserOffice({ office_id: -1, office_name: "NIC State Centre", office_code: user.office_code || "ASNIC" });
                    } else if (user.office_id) {
                        setCurrentUserOffice({ office_id: user.office_id, office_name: user.office_name || user.office_code || `Office ${user.office_id}`, office_code: user.office_code || "" });
                    }

                    if (user.user_level !== undefined && user.user_level !== null) {
                        setCurrentUserLevel({ level_id: user.user_level, level_name: user.levelDetails?.level_name || (user.user_level === 0 ? "NIC Admin" : `Level ${user.user_level}`) });
                    }
                }
            } catch (error) {
                console.error("Failed to fetch user data for editing", error);
                toast.error("Failed to load user data");
            } finally {
                setInitialLoading(false);
            }
        };
        fetchUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isEditMode, id, officeList, userLevelList]);

    const displayedOfficeList = React.useMemo(() => {
        const list = [...officeList];
        if (currentUserOffice && !list.some((o: any) => String(o.office_id) === String(currentUserOffice.office_id))) {
            list.unshift(currentUserOffice);
        }
        return list;
    }, [officeList, currentUserOffice]);

    const displayedLevelList = React.useMemo(() => {
        const list = [...userLevelList];
        if (currentUserLevel && !list.some((l: any) => String(l.level_id) === String(currentUserLevel.level_id))) {
            list.unshift(currentUserLevel);
        }
        return list;
    }, [userLevelList, currentUserLevel]);

    const { values: formData, errors: fieldErrors, handleChange, validateAll, setBackendErrors, resetForm, setFieldValue } = useForm({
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
        access_key: isEditMode ? [
            // In edit mode, password is optional but must be strong if provided
            { check: (val: string) => val === "" || val.length >= 8, message: "Password must be at least 8 characters" },
        ] : strongPasswordRules,
        reaccess_key: isEditMode ? [
            { check: (val: string, allValues: any) => val === allValues.access_key, message: "Passwords do not match" }
        ] : [
            { check: isRequired, message: "Please retype your password" },
            { check: (val: string, allValues: any) => val === allValues.access_key, message: "Passwords do not match" }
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
        if (isEditMode && userOriginalData) {
            setFieldValue("office", userOriginalData.office_id !== undefined && userOriginalData.office_id !== null ? String(userOriginalData.office_id) : "");
            setFieldValue("user_name", userOriginalData.username || "");
            setFieldValue("user_level", userOriginalData.user_level !== undefined && userOriginalData.user_level !== null ? String(userOriginalData.user_level) : "");
            setFieldValue("name", userOriginalData.name || "");
            setFieldValue("designation", userOriginalData.designation || "");
            setFieldValue("mobile_no", userOriginalData.mobile || "");
            setFieldValue("email", userOriginalData.email || "");
            setFieldValue("access_key", "");
            setFieldValue("reaccess_key", "");
        } else {
            resetForm();
        }
    };

    const handleOfficeChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        handleChange(e);
        const officeId = parseInt(e.target.value, 10);
        if (!isNaN(officeId)) {
            try {
                const response = await generateUserName(officeId);
                setFieldValue("user_name", response.username);
            } catch (error) {
                console.error("Failed to generate username:", error);
                toast.error("Failed to auto-generate username");
            }
        } else {
            setFieldValue("user_name", "");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateAll()) {
            toast.error("Please fix the validation errors");
            return;
        }

        setLoading(true);

        try {
            // Find office_code corresponding to selected office_id
            const selectedOffice = displayedOfficeList.find((o: any) => String(o.office_id) === String(formData.office));
            const office_code = selectedOffice ? selectedOffice.office_code : (userOriginalData?.office_code || "");

            const payload = {
                ...formData,
                office_code
            };

            if (isEditMode) {
                await updateDepartmentUser(parseInt(id!), payload);
                queryClient.invalidateQueries({ queryKey: ['manageDepartmentUser'] });
                toast.success("User updated successfully!");
            } else {
                await addDepartmentUser(payload);
                queryClient.invalidateQueries({ queryKey: ['manageDepartmentUser'] });
                toast.success("User created successfully!");
            }
            resetForm();
            navigate("/users/department");
        } catch (err: any) {
            console.error(err);
            const backendMsg = err?.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} user`;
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

    const subtitleText = isEditMode 
        ? "Update the information for this user." 
        : (isSystemAdmin ? "Enter the information for the new office user." : "Enter the information for the new department user.");

    return (
        <UserManagementPageLayout title="" isLoading={initialLoading}>
            <div className="w-full max-w-4xl mx-auto">
                <FormLayout 
                    title={isEditMode ? "Edit User Details" : "User Details"}
                    subtitle={subtitleText}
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
                                onChange={handleOfficeChange}
                                required
                                error={fieldErrors.office}
                                disabled={isSystemAdmin || isEditMode}
                            >
                                <option value="" disabled>Select an Office</option>
                                {displayedOfficeList?.map((office: any) => (
                                    <option key={office.office_id} value={office.office_id}>
                                        {office.office_name} (Code: {office.office_code})
                                    </option>
                                ))}
                            </FormSelect>

                            <FormInput
                                label="System Generated User Name"
                                name="user_name"
                                placeholder="User Name (Auto-Generated)"
                                icon={User}
                                value={formData.user_name}
                                onChange={handleChange}
                                required
                                error={fieldErrors.user_name}
                                readOnly={true}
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
                                {displayedLevelList?.map((level: any) => (
                                    <option key={level.level_id} value={level.level_id}>
                                        {level.level_name}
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
                                label={isEditMode ? "New Password (leave blank to keep current)" : "Password"}
                                name="access_key"
                                type="password"
                                placeholder={isEditMode ? "Leave blank to keep current password" : "Type Your Password"}
                                icon={Lock}
                                tooltip={<PasswordPolicyTooltip />}
                                value={formData.access_key}
                                onChange={handleChange}
                                required={!isEditMode}
                                error={fieldErrors.access_key}
                            />

                            <FormInput
                                label={isEditMode ? "Confirm New Password" : "Retype Password"}
                                name="reaccess_key"
                                type="password"
                                placeholder={isEditMode ? "Confirm new password" : "Retype Your Password"}
                                icon={Lock}
                                tooltip={<PasswordPolicyTooltip />}
                                value={formData.reaccess_key}
                                onChange={handleChange}
                                required={!isEditMode}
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
