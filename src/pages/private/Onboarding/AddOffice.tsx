import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import FormSelect from "../../../components/Forms/ForminputSelect";
import FormTextarea from "../../../components/Forms/ForminputTextarea";
import Button from "../../../components/Button/Button";
import { Hash, Building, MapPin, ToggleRight, Mail } from "lucide-react";
import { isRequired, isValidEmail, isAlphaNumericStrict, isAlphaNumericChars } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import { getDistricts, generateOfficeCode } from "../../../api/managedataApi";
import { addOffice } from "../../../api/onboardingApi";
import { ASSAM_DISTRICTS } from "../../../constants/districts";

const AddOffice: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [districtsList, setDistrictsList] = useState<any[]>([]);

    const { values: formData, errors: fieldErrors, handleChange, setFieldValue, validateAll, setBackendErrors, resetForm } = useForm({
        state: "AS",
        office_code: "",
        office_name: "",
        office_address: "",
        district: "",
        rec_enable: "",
        office_email: ""
    }, {
        office_code: [
            { check: isRequired, message: "This field is required" },
            { check: isAlphaNumericStrict, message: "Office Code can only contain letters and numbers without spaces" }
        ],
        office_name: [
            { check: isRequired, message: "This field is required" },
            { check: isAlphaNumericChars, message: "Office Name contains invalid characters" }
        ],
        office_address: [
            { check: isRequired, message: "This field is required" },
            { check: isAlphaNumericChars, message: "Office Address contains invalid characters" }
        ],
        district: [
            { check: isRequired, message: "Please select a district" }
        ],
        rec_enable: [
            { check: isRequired, message: "This field is required" },
            { check: isAlphaNumericChars, message: "Invalid characters in Recruitment Enable" }
        ],
        office_email: [
            { check: isRequired, message: "This field is required" },
            { check: isValidEmail, message: "Please enter a valid email address" }
        ]
    });

    const fetchOfficeCode = async () => {
        try {
            const response: any = await generateOfficeCode("AS");
            const newCode = response?.data?.office_code || response?.office_code;
            if (newCode) {
                setFieldValue("office_code", newCode);
            }
        } catch (error) {
            console.error("Failed to generate office code:", error);
            toast.error("Failed to generate office code");
        }
    };

    useEffect(() => {
        const fetchDistricts = async () => {
            try {
                const response = await getDistricts();
                const data = Array.isArray(response) ? response : (response as any).data || [];
                if (data.length > 0) {
                    setDistrictsList(data);
                } else {
                    setDistrictsList(ASSAM_DISTRICTS);
                }
            } catch (error) {
                console.error("Failed to load districts:", error);
                setDistrictsList(ASSAM_DISTRICTS);
            }
        };

        fetchDistricts();
        fetchOfficeCode();
    }, []);

    const handleReset = () => {
        resetForm();
        setFieldValue("state", "AS");
        fetchOfficeCode();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateAll()) {
            return;
        }

        setLoading(true);

        try {
            await addOffice({
                state: "AS",
                office_code: formData.office_code,
                office_name: formData.office_name,
                office_address: formData.office_address,
                district: formData.district,
                rec_enable: formData.rec_enable,
                office_email: formData.office_email
            });
            toast.success("Office added successfully!");
            resetForm();
            navigate("/onboarding/view");
        } catch (err: any) {
            console.error(err);
            const backendMsg = err?.response?.data?.message || "Failed to add office";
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
        <div className="w-full max-w-4xl mx-auto space-y-6">
            <FormLayout
                title="Office Details"
                subtitle="Enter the information for the new office."
                width="w-full"
            >
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <p className="text-sm text-red-500 italic">* fields are mandatory</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormInput
                            label="Office Code"
                            name="office_code"
                            placeholder="Office Code"
                            icon={Hash}
                            value={formData.office_code}
                            onChange={handleChange}
                            required
                            error={fieldErrors.office_code}
                            disabled={true} // Auto-generated
                        />

                        <FormInput
                            label="Office Name"
                            name="office_name"
                            placeholder="Office Name"
                            icon={Building}
                            value={formData.office_name}
                            onChange={handleChange}
                            required
                            error={fieldErrors.office_name}
                        />

                        <FormSelect
                            label="Select District"
                            name="district"
                            icon={MapPin}
                            value={formData.district}
                            onChange={handleChange}
                            required
                            error={fieldErrors.district}
                        >
                            <option value="">Click here to select</option>
                            {districtsList.map((districtItem: any) => {
                                const distName = typeof districtItem === 'string' ? districtItem : (districtItem.district_name || districtItem.name || '');
                                const distKey = typeof districtItem === 'object' && districtItem.district_code ? districtItem.district_code : distName;
                                return (
                                    <option key={distKey} value={distName}>
                                        {distName}
                                    </option>
                                );
                            })}
                        </FormSelect>

                        <FormSelect
                            label="Recruitment Enable"
                            name="rec_enable"
                            icon={ToggleRight}
                            value={formData.rec_enable}
                            onChange={handleChange}
                            required
                            error={fieldErrors.rec_enable}
                        >
                            <option value="">Click here to select</option>
                            <option value="1">Enabled</option>
                            <option value="0">Disabled</option>
                        </FormSelect>

                        <div className="md:col-span-2">
                            <FormInput
                                label="Office Email"
                                name="office_email"
                                type="email"
                                placeholder="Office Email"
                                icon={Mail}
                                value={formData.office_email}
                                onChange={handleChange}
                                required
                                error={fieldErrors.office_email}
                            />
                        </div>

                        <div className="md:col-span-2">
                            <FormTextarea
                                label="Office Address"
                                name="office_address"
                                placeholder="Address"
                                icon={MapPin}
                                value={formData.office_address}
                                onChange={handleChange}
                                required
                                error={fieldErrors.office_address}
                                maxLength={200}
                                rows={3}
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
                            onClick={() => navigate("/onboarding/view")}
                            className="ml-auto bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-500 dark:text-white dark:hover:bg-gray-600 border-none"
                        />
                    </div>
                </form>
            </FormLayout>
        </div>
    );
};

export default AddOffice;
