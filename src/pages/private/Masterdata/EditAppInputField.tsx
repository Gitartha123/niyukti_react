import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import FormLayout from "../../../components/Common/formLayout";
import FormInput from "../../../components/Forms/ForminputText";
import FormSelect from "../../../components/Forms/ForminputSelect";
import Button from "../../../components/Button/Button";
import { Type, Hash, List, Plus, Trash2, ArrowUp, ArrowDown, Info, Loader2 } from "lucide-react";
import MasterdataPageLayout from "../../../components/DashboardModules/Masterdata/MasterdataPageLayout";
import { isRequired, isNumeric, isMaxLength } from "../../../utils/validation";
import { useForm } from "../../../hooks/useForm";
import { toast } from "react-toastify";
import {
  updateManageAppInputField,
  getManageAppInputFieldById,
  getAppInputFieldOptions,
  saveAppInputFieldOptions,
  type FieldOptionItem,
} from "../../../api/managedataApi";

const VALID_INPUT_TYPES = [
  "text",
  "number",
  "email",
  "date",
  "select",
  "radio",
  "checkbox",
  "textarea",
  "file",
];

const OPTION_INPUT_TYPES = new Set(["select", "radio", "checkbox"]);

const normalizeInputType = (type?: string | null): string => {
  if (!type) return "";
  const lower = type.toLowerCase().trim();
  if (lower === "textbox" || lower === "text") return "text";
  if (lower === "dropdown" || lower === "select") return "select";
  if (VALID_INPUT_TYPES.includes(lower)) return lower;
  return "";
};

const EditAppInputField: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [fieldName, setFieldName] = useState<string>("");
  const [dropdownSrc, setDropdownSrc] = useState<string>("");
  const [options, setOptions] = useState<FieldOptionItem[]>([]);
  const [initialOptions, setInitialOptions] = useState<FieldOptionItem[]>([]);
  const [syncToDrafts, setSyncToDrafts] = useState(false);
  const [optionsError, setOptionsError] = useState<string | null>(null);

  // Try to get data from location state (passed from ManageAppInputField)
  const itemState = location.state as any;

  const {
    values: formData,
    errors: fieldErrors,
    handleChange,
    validateAll,
    setFieldValue,
    setBackendErrors,
    resetForm,
  } = useForm(
    {
      fieldlabel: "",
      fieldlength: "10",
      input_type: "",
      is_date: "0",
    },
    {
      fieldlabel: [
        { check: isRequired, message: "Field Label is required" },
        { check: (val) => isMaxLength(val, 100), message: "Field Label cannot exceed 100 characters" },
      ],
      fieldlength: [
        { check: isRequired, message: "Field Length is required" },
        { check: isNumeric, message: "Field Length must be a number" },
        { check: (val) => parseInt(val, 10) > 0, message: "Field Length must be greater than 0" },
      ],
      input_type: [
        { check: isRequired, message: "Input Type is required" },
        { check: (val) => isMaxLength(val, 30), message: "Input Type cannot exceed 30 characters" },
      ],
    }
  );

  // Populate field details
  useEffect(() => {
    if (itemState) {
      setFieldName(itemState.fieldname || "");
      setDropdownSrc(itemState.dropdown_src || "");
      setFieldValue("fieldlabel", itemState.fieldlabel || "", false);
      setFieldValue("fieldlength", itemState.fieldlength?.toString() || "10", false);
      setFieldValue("input_type", normalizeInputType(itemState.input_type), false);
      setFieldValue(
        "is_date",
        itemState.is_date === 1 || itemState.is_date === true || itemState.is_date === "1" ? "1" : "0",
        false
      );
    } else if (id) {
      setInitialLoading(true);
      getManageAppInputFieldById(id)
        .then((field: any) => {
          if (field) {
            setFieldName(field.fieldname || "");
            setDropdownSrc(field.dropdown_src || "");
            setFieldValue("fieldlabel", field.fieldlabel || "", false);
            setFieldValue("fieldlength", field.fieldlength?.toString() || "10", false);
            setFieldValue("input_type", normalizeInputType(field.input_type), false);
            setFieldValue(
              "is_date",
              field.is_date === 1 || field.is_date === true || field.is_date === "1" ? "1" : "0",
              false
            );
          }
        })
        .catch((err) => {
          console.error("Failed to load field details:", err);
          toast.error("Failed to load application input field details");
        })
        .finally(() => {
          setInitialLoading(false);
        });
    }
  }, [id]);

  // Always load saved options from dropdown_master for this field
  useEffect(() => {
    if (!id) return;
    let active = true;
    setOptionsLoading(true);
    getAppInputFieldOptions(id)
      .then((res) => {
        if (!active || !res) return;
        if (res.fieldname) setFieldName(res.fieldname);
        if (typeof res.dropdown_src === "string") setDropdownSrc(res.dropdown_src);
        const loaded = (res.options || []).map((o) => ({
          dropdown_id: o.dropdown_id,
          dropdown_text: o.dropdown_text || "",
          dropdown_value: o.dropdown_value || "",
        }));
        setOptions(loaded);
        setInitialOptions(loaded);
      })
      .catch((err) => {
        console.error("Failed to load field options:", err);
      })
      .finally(() => {
        if (active) setOptionsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const supportsOptions = OPTION_INPUT_TYPES.has(formData.input_type);
  const normalizedSource = dropdownSrc.trim().toLowerCase();
  const hasExternalSource = Boolean(
    normalizedSource && normalizedSource !== "dropdown_maping"
  );
  const externalSourceLabels: Record<string, string> = {
    rcategory: "Reservation Categories",
    exam_language: "Exam Languages",
    exam_center: "Exam Centers",
  };
  const friendlySourceLabel =
    externalSourceLabels[normalizedSource] || "the configured list";

  const handleAddOption = () => {
    setOptionsError(null);
    setOptions((prev) => [...prev, { dropdown_text: "", dropdown_value: "" }]);
  };

  const handleOptionChange = (
    idx: number,
    key: "dropdown_text" | "dropdown_value",
    value: string
  ) => {
    setOptionsError(null);
    setOptions((prev) => prev.map((opt, i) => (i === idx ? { ...opt, [key]: value } : opt)));
  };

  const handleRemoveOption = (idx: number) => {
    setOptionsError(null);
    setOptions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleMoveOption = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= options.length) return;
    setOptions((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const validateOptions = (): string | null => {
    if (!supportsOptions || hasExternalSource) return null;
    const seen = new Set<string>();
    for (let i = 0; i < options.length; i++) {
      const label = options[i].dropdown_text.trim();
      const val = options[i].dropdown_value.trim();
      if (!label || !val) {
        return `Option #${i + 1}: both Label and Value are required.`;
      }
      if (label.length > 50) {
        return `Option #${i + 1}: Label cannot exceed 50 characters.`;
      }
      if (val.length > 30) {
        return `Option #${i + 1}: Value cannot exceed 30 characters.`;
      }
      const key = val.toLowerCase();
      if (seen.has(key)) {
        return `Duplicate option value "${val}" is not allowed.`;
      }
      seen.add(key);
    }
    return null;
  };

  const handleReset = () => {
    setOptionsError(null);
    if (itemState) {
      setFieldValue("fieldlabel", itemState.fieldlabel || "", false);
      setFieldValue("fieldlength", itemState.fieldlength?.toString() || "10", false);
      setFieldValue("input_type", normalizeInputType(itemState.input_type), false);
      setFieldValue(
        "is_date",
        itemState.is_date === 1 || itemState.is_date === true || itemState.is_date === "1" ? "1" : "0",
        false
      );
    } else {
      resetForm();
    }
    setOptions(initialOptions.map((o) => ({ ...o })));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateAll()) {
      return;
    }

    const optErr = validateOptions();
    if (optErr) {
      setOptionsError(optErr);
      toast.error(optErr);
      return;
    }

    setLoading(true);

    try {
      const payload = {
        fieldlabel: formData.fieldlabel.trim(),
        fieldlength: parseInt(formData.fieldlength, 10),
        input_type: formData.input_type,
        is_date: formData.is_date === "1",
      };

      await updateManageAppInputField(id!, payload);

      if (supportsOptions && !hasExternalSource) {
        const cleanedOptions = options.map((o) => ({
          dropdown_text: o.dropdown_text.trim(),
          dropdown_value: o.dropdown_value.trim(),
        }));
        const optRes = await saveAppInputFieldOptions(id!, cleanedOptions, syncToDrafts);
        if (optRes?.syncedPosts > 0) {
          toast.info(`Updated ${optRes.syncedPosts} draft post(s) with the new choices.`);
        }
      }

      queryClient.invalidateQueries({ queryKey: ["manage-app-input"] });
      toast.success("Application Input Field updated successfully!");
      navigate("/master-data/edit-input");
    } catch (err: any) {
      console.error("Update field error:", err);
      const backendMsg = err?.response?.data?.message || "Failed to update field";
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
    <MasterdataPageLayout isLoading={initialLoading}>
      <div className="w-full max-w-4xl mx-auto">
        <FormLayout
          title="Edit Application Input Field"
          subtitle="Update the information and option values for this application input field."
          width="w-full"
        >
          <form noValidate className="space-y-6" onSubmit={handleSubmit}>
            <p className="text-sm text-red-500 italic">* fields are mandatory</p>

            {/* Field Name (Read-only reference) */}
            {fieldName && (
              <div className="col-span-1 md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Field Name (Code)
                </label>
                <div className="w-full px-4 py-2 border rounded-lg bg-gray-100 dark:bg-slate-700 dark:border-slate-600 text-gray-700 dark:text-gray-300 font-mono text-sm">
                  {fieldName}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                label="Field Label"
                name="fieldlabel"
                placeholder="Enter Field Label"
                icon={Type}
                value={formData.fieldlabel}
                onChange={handleChange}
                required
                error={fieldErrors.fieldlabel}
              />

              <FormInput
                label="Field Length"
                name="fieldlength"
                type="number"
                placeholder="Enter Field Length"
                icon={Hash}
                value={formData.fieldlength}
                onChange={handleChange}
                required
                error={fieldErrors.fieldlength}
                min="1"
              />

              <FormSelect
                label="Input Type"
                name="input_type"
                icon={List}
                value={formData.input_type}
                onChange={handleChange}
                required
                error={fieldErrors.input_type}
              >
                <option value="">Select Input Type</option>
                <option value="text">Text</option>
                <option value="number">Number</option>
                <option value="email">Email</option>
                <option value="date">Date</option>
                <option value="select">Select (Dropdown)</option>
                <option value="radio">Radio</option>
                <option value="checkbox">Checkbox</option>
                <option value="textarea">Textarea</option>
                <option value="file">File</option>
              </FormSelect>

              <div className="flex items-center h-full pt-6">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_date === "1"}
                    onChange={(e) => setFieldValue("is_date", e.target.checked ? "1" : "0")}
                    className="w-5 h-5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700"
                  />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Is Date Field?
                  </span>
                </label>
              </div>
            </div>

            {/* Option Values Editor for Select / Radio / Checkbox */}
            {supportsOptions && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                      Option Values
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Default choices displayed everywhere unless an office customizes them for a specific post.
                    </p>
                  </div>
                  {!hasExternalSource && (
                    <button
                      type="button"
                      onClick={handleAddOption}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0c0662] hover:bg-[#19127a] text-white text-xs font-semibold transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Option
                    </button>
                  )}
                </div>

                {hasExternalSource ? (
                  <div className="flex items-start gap-2 rounded-lg border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/40 p-3 text-xs text-indigo-900 dark:text-indigo-200">
                    <Info className="w-4 h-4 shrink-0 mt-0.5 text-indigo-700 dark:text-indigo-400" />
                    <span>
                      Choices for this field are managed automatically from{" "}
                      <strong>{friendlySourceLabel}</strong> and cannot be edited here.
                    </span>
                  </div>
                ) : optionsLoading ? (
                  <div className="flex items-center gap-2 py-4 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading saved options...
                  </div>
                ) : options.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                    No options added yet. Click <strong>Add Option</strong> to define values.
                    {formData.input_type === "checkbox" && (
                      <span className="block mt-1">
                        Leave empty to render a single Yes/No checkbox.
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="hidden sm:grid sm:grid-cols-12 gap-2 px-1 text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                      <span className="col-span-1 text-center">#</span>
                      <span className="col-span-5">Option Label (max 50)</span>
                      <span className="col-span-4">Option Value (max 30)</span>
                      <span className="col-span-2 text-center">Actions</span>
                    </div>

                    {options.map((opt, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2"
                      >
                        <span className="sm:col-span-1 text-center text-xs font-semibold text-slate-500">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          maxLength={50}
                          placeholder="e.g. Male"
                          value={opt.dropdown_text}
                          onChange={(e) => handleOptionChange(idx, "dropdown_text", e.target.value)}
                          className="sm:col-span-5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#090979]/20 focus:border-[#090979]"
                        />
                        <input
                          type="text"
                          maxLength={30}
                          placeholder="e.g. M"
                          value={opt.dropdown_value}
                          onChange={(e) => handleOptionChange(idx, "dropdown_value", e.target.value)}
                          className="sm:col-span-4 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#090979]/20 focus:border-[#090979]"
                        />
                        <div className="sm:col-span-2 flex items-center justify-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveOption(idx, -1)}
                            title="Move up"
                            className="p-1 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === options.length - 1}
                            onClick={() => handleMoveOption(idx, 1)}
                            title="Move down"
                            className="p-1 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(idx)}
                            title="Remove option"
                            className="p-1 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {optionsError && (
                  <p className="text-xs font-medium text-red-600 dark:text-red-400">
                    {optionsError}
                  </p>
                )}

                {!hasExternalSource && (
                  <label className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={syncToDrafts}
                      onChange={(e) => setSyncToDrafts(e.target.checked)}
                      className="w-4 h-4 accent-[#090979] rounded"
                    />
                    <span>
                      Also apply these choices to existing draft (unpublished) recruitments
                    </span>
                  </label>
                )}
              </div>
            )}

            <div className="flex gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
              <Button
                text={loading ? "Saving..." : "Save Changes"}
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
                onClick={() => navigate("/master-data/edit-input")}
                className="ml-auto bg-gray-500 text-white hover:bg-gray-600 dark:bg-gray-500 dark:text-white dark:hover:bg-gray-600 border-none"
              />
            </div>
          </form>
        </FormLayout>
      </div>
    </MasterdataPageLayout>
  );
};

export default EditAppInputField;
