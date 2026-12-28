import React from "react";
import FormLayout from "../Common/formLayout";
import FormInput from "./ForminputText";
import FormSelect from "../Forms/ForminputSelect";
import FormTextarea from "../Forms/ForminputTextarea";
import Button from "../Button/Button";

import {
  Building2,
  User,
  Briefcase,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";

import { ASSAM_DISTRICTS } from "../../constants/districts";
import {
  isRequired,
  isAlphabetic,
  isValidPhone,
  isValidEmail
} from "../../utils/validation";
import { useForm } from "../../hooks/useForm";

const RegistrationForm: React.FC = () => {
  const { values: formData, errors: fieldErrors, handleChange, validateAll } = useForm({
    agencyName: "",
    position: "",
    state: "",
    district: "",
    contactPerson: "",
    designation: "",
    mobile: "",
    email: "",
    address: "",
    remark: "",
  }, {
    agencyName: [{ check: isRequired, message: "This field is required" }],
    position: [{ check: isRequired, message: "This field is required" }],
    state: [{ check: isRequired, message: "This field is required" }],
    district: [{ check: isRequired, message: "This field is required" }],
    contactPerson: [
      { check: isRequired, message: "This field is required" },
      { check: isAlphabetic, message: "Only alphabets are allowed" }
    ],
    mobile: [
      { check: isRequired, message: "This field is required" },
      { check: isValidPhone, message: "Enter a valid 10-digit mobile number" }
    ],
    email: [
      { check: isRequired, message: "This field is required" },
      { check: isValidEmail, message: "Enter a valid email address" }
    ]
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateAll()) {
      return;
    }

    // Submit logic here
    console.log("Submitting:", formData);
    
    // Example of setting backend errors if API call fails:
    // try {
    //   await submitRegistration(formData);
    // } catch (err: any) {
    //   if (err?.response?.data?.fieldErrors) {
    //     setBackendErrors(err.response.data.fieldErrors);
    //   }
    // }
  };

  return (
    <FormLayout
      title="Register Your Agency / Department"
      subtitle="Register for Recruitment Drive through Niyukti Portal"
      width="max-w-7xl"
    >
      <div className="space-y-6">

        <div className="rounded-xl border border-blue-200 bg-blue-100 p-4 text-center">
          <h2 className="text-xl font-bold text-blue-900 underline">
            Register Your Agency / Department for Recruitment Drive Through
            Niyukti Portal
          </h2>
        </div>


        <div className="rounded-xl border border-blue-200 bg-blue-50">
          <div className="rounded-t-xl bg-blue-200 px-4 py-3 font-semibold text-gray-700">
            Instructions
          </div>

          <div className="p-4 text-sm text-gray-700">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                This registration is only for Government Departments of Assam
                willing to conduct recruitment drives through the Niyukti Portal.
              </li>

              <li>
                Once the department is registered, an account will be created
                through which recruitment drives can be configured.
              </li>

              <li>
                Please provide a valid contact person's name, mobile number and
                email address for future communication.
              </li>
            </ul>
          </div>
        </div>


        <form className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" onSubmit={handleSubmit}>

          <FormInput
            label="Agency / Department Name"
            name="agencyName"
            type="text"
            placeholder="Enter Agency/Department Name"
            icon={Building2}
            value={formData.agencyName}
            onChange={handleChange}
            error={fieldErrors.agencyName}
          />


          <FormSelect
            label="Agency / Department Position"
            name="position"
            value={formData.position}
            onChange={handleChange}
            error={fieldErrors.position}
          >
            <option value="">
              Select Position
            </option>
            <option value="state">
              State Level
            </option>
            <option value="district">
              District Level
            </option>
          </FormSelect>


          <FormSelect
            label="State"
            name="state"
            value={formData.state}
            onChange={handleChange}
            error={fieldErrors.state}
          >
            <option value="">
              Select State
            </option>
            <option value="assam">
              Assam
            </option>
          </FormSelect>


          <FormSelect
            label="District"
            name="district"
            value={formData.district}
            onChange={handleChange}
            error={fieldErrors.district}
          >
            <option value="">
              Select District
            </option>
            {ASSAM_DISTRICTS.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </FormSelect>


          <FormInput
            label="Contact Person Name"
            name="contactPerson"
            type="text"
            placeholder="Enter Contact Person Name"
            icon={User}
            value={formData.contactPerson}
            onChange={handleChange}
            error={fieldErrors.contactPerson}
          />


          <FormInput
            label="Contact Person Designation"
            name="designation"
            type="text"
            placeholder="Enter Designation"
            icon={Briefcase}
            value={formData.designation}
            onChange={handleChange}
            error={fieldErrors.designation}
          />


          <FormInput
            label="Mobile Number"
            name="mobile"
            type="tel"
            placeholder="Enter Mobile Number"
            icon={Phone}
            maxLength={10}
            value={formData.mobile}
            onChange={handleChange}
            error={fieldErrors.mobile}
            onKeyPress={(e) => {
              if (!/[0-9]/.test(e.key)) {
                e.preventDefault();
              }
            }}
          />


          <FormInput
            label="Email Address"
            name="email"
            type="email"
            placeholder="Enter Email Address"
            icon={Mail}
            value={formData.email}
            onChange={handleChange}
            error={fieldErrors.email}
          />


          <div></div>


          <div className="md:col-span-2 xl:col-span-3">
            <FormTextarea
              label="Address"
              name="address"
              rows={3}
              placeholder="Enter Department Address"
              icon={MapPin}
              value={formData.address}
              onChange={handleChange}
              error={fieldErrors.address}
            />
          </div>


          <div className="md:col-span-2 xl:col-span-3">
            <FormTextarea
              label="Note / Remark"
              name="remark"
              rows={4}
              placeholder="Enter Note or Remark (Optional)"
              value={formData.remark}
              onChange={handleChange}
              error={fieldErrors.remark}
            />
          </div>


          <div className="flex justify-center pt-2 md:col-span-2 xl:col-span-3">
            <Button type="submit" text="Submit Your Request" />
          </div>

        </form>
      </div>
    </FormLayout>
  );
};

export default RegistrationForm;