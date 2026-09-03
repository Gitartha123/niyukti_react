import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import FormSelect from "../../../components/Forms/ForminputSelect";
import FormTextarea from "../../../components/Forms/ForminputTextarea";
import Button from "../../../components/Button/Button";
import { Map, Hash, Building, MapPin, ToggleRight, Mail } from "lucide-react";
import { isRequired, isValidEmail, isAlphaNumericStrict, isAlphaNumericChars } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import { getStates, generateOfficeCode } from "../../../api/managedataApi";
import { addOffice } from "../../../api/onboardingApi";

const AddOffice: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [statesList, setStatesList] = useState<any[]>([]);

    useEffect(() => {
        const fetchStates = async () => {
            try {
                const response = await getStates();
                // Check if response has data array or is the array itself
                const data = Array.isArray(response) ? response : (response as any).data || [];
                setStatesList(data);
            } catch (error) {
                console.error("Failed to load states:", error);
                toast.error("Failed to load state list");
            }
        };
        fetchStates();
    }, []);


    const { values: formData, errors: fieldErrors, handleChange, setFieldValue, validateAll, setBackendErrors, resetForm } = useForm({
        state: "",
        office_code: "",
        office_name: "",
        office_address: "",
        district: "",
        rec_enable: "",
        office_email: ""
    }, {
        state: [{ check: isRequired, message: "This field is required" }],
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
            { check: isRequired, message: "This field is required" },
            { check: isAlphaNumericChars, message: "District contains invalid characters" }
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

    const prevStateRef = useRef(formData.state);

    useEffect(() => {
        if (formData.state === prevStateRef.current) return;
        prevStateRef.current = formData.state;

        const fetchOfficeCode = async () => {
            if (formData.state) {
                try {
                    const response: any = await generateOfficeCode(formData.state);
                    const newCode = response?.data?.office_code || response?.office_code;
                    if (newCode) {
                        setFieldValue("office_code", newCode);
                    }
                } catch (error) {
                    console.error("Failed to generate office code:", error);
                    toast.error("Failed to generate office code");
                }
            } else {
                setFieldValue("office_code", "");
            }
        };
        fetchOfficeCode();
    }, [formData.state, setFieldValue]);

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
            // Actual API call
            await addOffice({
                state: formData.state,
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
                        <FormSelect
                            label="Select State"
                            name="state"
                            icon={Map}
                            value={formData.state}
                            onChange={handleChange}
                            required
                            error={fieldErrors.state}
                        >
                            <option value="">Click here to select</option>
                            {statesList.map((state) => (
                                <option key={state.st_code} value={state.st_code}>
                                    {state.st_name}
                                </option>
                            ))}
                        </FormSelect>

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

                        <FormInput
                            label="District Name"
                            name="district"
                            placeholder="District Name"
                            icon={Map}
                            value={formData.district}
                            onChange={handleChange}
                            required
                            error={fieldErrors.district}
                        />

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
