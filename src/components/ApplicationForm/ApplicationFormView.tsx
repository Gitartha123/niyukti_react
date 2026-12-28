import React from "react";
import {
  User,
  GraduationCap,
  Briefcase,
  FileUp,
  Upload,
  CheckCircle2,
  Loader2,
  Plus,
  Trash2,
  Info,
  Check,
} from "lucide-react";
import type {
  ApplicationPreviewData,
  PreviewField,
  PreviewSection,
  PreviewSelectOption,
} from "../../api/recruitmentApi";

export type FormTabKey = "basic" | "qualification" | "experience" | "documents";

export const APP_THEME = {
  headerBanner:
    "bg-gradient-to-r from-[#020024] via-[#0c0662] to-[#090979] text-white rounded-xl shadow-md",
  sectionCard:
    "bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden",
  sectionHeader:
    "bg-gradient-to-r from-[#020024] to-[#090979] text-white px-4 py-2.5 text-xs font-semibold flex items-center justify-between border-b-2 border-[#ff7642]",
  sectionBody: "p-3.5 sm:p-4 space-y-3",
  infoBanner:
    "flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 text-[11px] text-indigo-900 dark:text-indigo-200",
  inputBase:
    "w-full rounded-lg border bg-white dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#090979]/20 focus:border-[#090979] dark:focus:border-indigo-400 disabled:bg-slate-50 dark:disabled:bg-slate-800/60 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:cursor-default transition",
  inputValid: "border-slate-300 dark:border-slate-700",
  inputError: "border-red-500 dark:border-red-500 focus:ring-red-500/20 focus:border-red-500",
  label: "block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1",
  primaryBtn:
    "inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-gradient-to-r from-[#020024] to-[#090979] hover:opacity-95 text-white text-xs sm:text-sm font-semibold shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed",
  secondaryBtn:
    "inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white text-xs sm:text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed",
  successBtn:
    "inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed",
  accentBtn:
    "inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0c0662] hover:bg-[#19127a] dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white text-xs font-medium shadow-sm transition disabled:opacity-50",
  copyBox:
    "flex items-center gap-2 px-2.5 py-1.5 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-900 rounded-lg text-[11px] text-[#0c0662] dark:text-indigo-200",
};

export const getFieldColSpan = (divSize: string): string => {
  if (!divSize) return "sm:col-span-6";
  if (divSize.includes("col-sm-12") || divSize.includes("col-md-12")) return "sm:col-span-12";
  if (divSize.includes("col-sm-4") || divSize.includes("col-md-4")) return "sm:col-span-4";
  if (divSize.includes("col-sm-3") || divSize.includes("col-md-3")) return "sm:col-span-3";
  return "sm:col-span-6";
};

export const getMaxKb = (docname: string, docSize: number): number => {
  const lower = (docname || "").toLowerCase();
  if (lower === "photo") return 50;
  if (lower === "signature") return 30;
  return docSize > 0 ? docSize : 200;
};

export interface StepItem {
  key: FormTabKey;
  stepNo: number;
  label: string;
  icon: React.ReactNode;
}

export const buildFormSteps = (experienceStep: boolean): StepItem[] => {
  const items: StepItem[] = [
    { key: "basic", stepNo: 1, label: "Basic Info", icon: <User className="w-3.5 h-3.5" /> },
    {
      key: "qualification",
      stepNo: 2,
      label: "Education Qualification",
      icon: <GraduationCap className="w-3.5 h-3.5" />,
    },
  ];
  if (experienceStep) {
    items.push({
      key: "experience",
      stepNo: 3,
      label: "Candidate Experience",
      icon: <Briefcase className="w-3.5 h-3.5" />,
    });
  }
  items.push({
    key: "documents",
    stepNo: experienceStep ? 4 : 3,
    label: "Document Uploads",
    icon: <FileUp className="w-3.5 h-3.5" />,
  });
  return items;
};

interface StepperProps {
  steps: StepItem[];
  activeKey: FormTabKey;
  completedKeys?: FormTabKey[];
  onSelect?: (key: FormTabKey) => void;
  interactive?: boolean;
}

export const ApplicationFormStepper: React.FC<StepperProps> = ({
  steps,
  activeKey,
  completedKeys = [],
  onSelect,
  interactive = true,
}) => (
  <div className="flex items-center justify-between gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1.5 shadow-sm">
    {steps.map((step) => {
      const isActive = activeKey === step.key;
      const isDone = !isActive && completedKeys.includes(step.key);
      return (
        <button
          key={step.key}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onSelect?.(step.key)}
          className={`flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] font-semibold transition ${
            isActive
              ? "bg-gradient-to-r from-[#020024] to-[#090979] text-white shadow-sm ring-1 ring-[#090979]/20"
              : isDone
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 hover:bg-emerald-100/80"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:hover:bg-transparent disabled:cursor-default"
          }`}
        >
          <span
            className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold shrink-0 ${
              isActive
                ? "bg-[#ff7642] text-white"
                : isDone
                ? "bg-emerald-600 text-white"
                : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
            }`}
          >
            {isDone ? <Check className="w-3 h-3 stroke-[2.5]" /> : step.stepNo}
          </span>
          <span className="truncate hidden sm:inline">{step.label}</span>
        </button>
      );
    })}
  </div>
);

interface BasicInfoCardProps {
  section: PreviewSection;
  fields: PreviewField[];
  getOptions: (field: PreviewField) => PreviewSelectOption[];
  isPreview?: boolean;
  values?: Record<string, any>;
  errors?: Record<string, string>;
  mobileConfirm?: string;
  emailConfirm?: string;
  onFieldChange?: (name: string, value: string) => void;
  onMobileConfirmChange?: (value: string) => void;
  onEmailConfirmChange?: (value: string) => void;
  onCopyAddress?: (target: "pe_" | "pb_" | "f_", source: "pr_" | "pe_" | "pb_") => void;
}

export const BasicInfoSectionCard: React.FC<BasicInfoCardProps> = ({
  section,
  fields,
  getOptions,
  isPreview = false,
  values = {},
  errors = {},
  mobileConfirm = "",
  emailConfirm = "",
  onFieldChange,
  onMobileConfirmChange,
  onEmailConfirmChange,
  onCopyAddress,
}) => {
  if (fields.length === 0) return null;

  return (
    <div className={APP_THEME.sectionCard}>
      <div className={APP_THEME.sectionHeader}>
        <span>{section.sec_label || section.sec_name}</span>
      </div>
      <div className={APP_THEME.sectionBody}>
        {section.copy_checkbox && section.sec_name === "permanent_address" && (
          <label className={`${APP_THEME.copyBox} ${isPreview ? "cursor-default" : "cursor-pointer"}`}>
            <input
              type="checkbox"
              disabled={isPreview}
              onChange={(e) => e.target.checked && onCopyAddress?.("pe_", "pr_")}
              className="accent-[#090979]"
            />
            <span>Same as your present address</span>
          </label>
        )}
        {section.copy_checkbox && section.sec_name === "birth_place" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label className={`${APP_THEME.copyBox} ${isPreview ? "cursor-default" : "cursor-pointer"}`}>
              <input
                type="checkbox"
                disabled={isPreview}
                onChange={(e) => e.target.checked && onCopyAddress?.("pb_", "pr_")}
                className="accent-[#090979]"
              />
              <span>Same as present address</span>
            </label>
            <label className={`${APP_THEME.copyBox} ${isPreview ? "cursor-default" : "cursor-pointer"}`}>
              <input
                type="checkbox"
                disabled={isPreview}
                onChange={(e) => e.target.checked && onCopyAddress?.("pb_", "pe_")}
                className="accent-[#090979]"
              />
              <span>Same as permanent address</span>
            </label>
          </div>
        )}
        {section.copy_checkbox && section.sec_name === "fathers_address" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <label className={`${APP_THEME.copyBox} ${isPreview ? "cursor-default" : "cursor-pointer"}`}>
              <input
                type="checkbox"
                disabled={isPreview}
                onChange={(e) => e.target.checked && onCopyAddress?.("f_", "pr_")}
                className="accent-[#090979]"
              />
              <span>Same as present address</span>
            </label>
            <label className={`${APP_THEME.copyBox} ${isPreview ? "cursor-default" : "cursor-pointer"}`}>
              <input
                type="checkbox"
                disabled={isPreview}
                onChange={(e) => e.target.checked && onCopyAddress?.("f_", "pe_")}
                className="accent-[#090979]"
              />
              <span>Same as permanent address</span>
            </label>
            <label className={`${APP_THEME.copyBox} ${isPreview ? "cursor-default" : "cursor-pointer"}`}>
              <input
                type="checkbox"
                disabled={isPreview}
                onChange={(e) => e.target.checked && onCopyAddress?.("f_", "pb_")}
                className="accent-[#090979]"
              />
              <span>Same as birth place</span>
            </label>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {fields.map((field) => {
            const colClass = getFieldColSpan(field.div_size);
            const normalizedType = String(field.input_type || "").toLowerCase().trim();
            const isDropdown = normalizedType === "dropdown" || normalizedType === "select";
            const isRadio = normalizedType === "radio";
            const isCheckbox = normalizedType === "checkbox";
            const isTextarea = normalizedType === "textarea";
            const opts = isDropdown || isRadio || isCheckbox ? getOptions(field) : [];
            const err = errors[field.fieldname];
            const inputCls = `${APP_THEME.inputBase} ${err ? APP_THEME.inputError : APP_THEME.inputValid}`;
            const rawVal = isPreview ? "" : String(values[field.fieldname] ?? "");
            const checkedValues = rawVal
              ? rawVal.split(",").map((v) => v.trim()).filter(Boolean)
              : [];

            return (
              <React.Fragment key={field.fieldname}>
                <div className={colClass}>
                  <label className={APP_THEME.label}>
                    {field.fieldlabel}
                    {field.mendatory && <span className="text-red-500 ml-0.5">*</span>}
                  </label>
                  {isDropdown ? (
                    <select
                      disabled={isPreview}
                      value={rawVal}
                      onChange={(e) => onFieldChange?.(field.fieldname, e.target.value)}
                      className={inputCls}
                    >
                      <option value="">Select {field.fieldlabel}</option>
                      {opts.map((o, i) => (
                        <option key={`${o.value}-${i}`} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : isRadio ? (
                    opts.length === 0 ? (
                      <p className="text-[11px] italic text-slate-400 py-1.5">
                        No options configured for this radio field.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        {opts.map((o, i) => (
                          <label
                            key={`${o.value}-${i}`}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition ${
                              rawVal === o.value
                                ? "border-[#090979] bg-indigo-50 text-[#0c0662] dark:border-indigo-400 dark:bg-indigo-950/40 dark:text-indigo-200"
                                : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                            } ${isPreview ? "cursor-default opacity-80" : "cursor-pointer"}`}
                          >
                            <input
                              type="radio"
                              name={field.fieldname}
                              value={o.value}
                              disabled={isPreview}
                              checked={!isPreview && rawVal === o.value}
                              onChange={() => onFieldChange?.(field.fieldname, o.value)}
                              className="accent-[#090979]"
                            />
                            <span>{o.label}</span>
                          </label>
                        ))}
                      </div>
                    )
                  ) : isCheckbox ? (
                    opts.length === 0 ? (
                      <label
                        className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 ${
                          isPreview ? "cursor-default opacity-80" : "cursor-pointer"
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={isPreview}
                          checked={!isPreview && (rawVal === "Yes" || rawVal === "1" || rawVal === "true")}
                          onChange={(e) => onFieldChange?.(field.fieldname, e.target.checked ? "Yes" : "No")}
                          className="accent-[#090979]"
                        />
                        <span>Yes</span>
                      </label>
                    ) : (
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        {opts.map((o, i) => {
                          const isChecked = !isPreview && checkedValues.includes(o.value);
                          return (
                            <label
                              key={`${o.value}-${i}`}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition ${
                                isChecked
                                  ? "border-[#090979] bg-indigo-50 text-[#0c0662] dark:border-indigo-400 dark:bg-indigo-950/40 dark:text-indigo-200"
                                  : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                              } ${isPreview ? "cursor-default opacity-80" : "cursor-pointer"}`}
                            >
                              <input
                                type="checkbox"
                                value={o.value}
                                disabled={isPreview}
                                checked={isChecked}
                                onChange={(e) => {
                                  const next = e.target.checked
                                    ? [...checkedValues, o.value]
                                    : checkedValues.filter((v) => v !== o.value);
                                  onFieldChange?.(field.fieldname, next.join(","));
                                }}
                                className="accent-[#090979]"
                              />
                              <span>{o.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    )
                  ) : isTextarea ? (
                    <textarea
                      disabled={isPreview}
                      rows={2}
                      maxLength={field.fieldlength || 250}
                      value={rawVal}
                      placeholder={field.field_placeholder || field.fieldlabel}
                      onChange={(e) => onFieldChange?.(field.fieldname, e.target.value)}
                      className={inputCls}
                    />
                  ) : (
                    <input
                      type={
                        field.is_date || normalizedType === "date"
                          ? "date"
                          : normalizedType === "number"
                          ? "number"
                          : normalizedType === "email"
                          ? "email"
                          : "text"
                      }
                      disabled={isPreview}
                      maxLength={field.fieldlength || 100}
                      value={rawVal}
                      placeholder={field.field_placeholder || field.fieldlabel}
                      onChange={(e) => onFieldChange?.(field.fieldname, e.target.value)}
                      className={`${inputCls} ${field.is_date || normalizedType === "date" ? "dark:[color-scheme:dark]" : ""}`}
                    />
                  )}
                  {err && <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">{err}</p>}
                </div>

                {field.fieldname === "mobile" && (
                  <div className="sm:col-span-6">
                    <label className={APP_THEME.label}>
                      Retype your {field.fieldlabel}
                      {field.mendatory && <span className="text-red-500 ml-0.5">*</span>}
                    </label>
                    <input
                      type="text"
                      disabled={isPreview}
                      maxLength={10}
                      value={isPreview ? "" : mobileConfirm}
                      onChange={(e) => onMobileConfirmChange?.(e.target.value)}
                      placeholder={`Retype your ${field.field_placeholder || field.fieldlabel}`}
                      className={`${APP_THEME.inputBase} ${errors.mobile_confirm ? APP_THEME.inputError : APP_THEME.inputValid}`}
                    />
                    {errors.mobile_confirm && (
                      <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">
                        {errors.mobile_confirm}
                      </p>
                    )}
                  </div>
                )}

                {field.fieldname === "email" && (
                  <div className="sm:col-span-6">
                    <label className={APP_THEME.label}>
                      Retype your {field.fieldlabel}
                      {field.mendatory && <span className="text-red-500 ml-0.5">*</span>}
                    </label>
                    <input
                      type="email"
                      disabled={isPreview}
                      value={isPreview ? "" : emailConfirm}
                      onChange={(e) => onEmailConfirmChange?.(e.target.value)}
                      placeholder={`Retype your ${field.field_placeholder || field.fieldlabel}`}
                      className={`${APP_THEME.inputBase} ${errors.email_confirm ? APP_THEME.inputError : APP_THEME.inputValid}`}
                    />
                    {errors.email_confirm && (
                      <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">
                        {errors.email_confirm}
                      </p>
                    )}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface QualificationPanelProps {
  qualifications: ApplicationPreviewData["qualifications"];
  isPreview?: boolean;
  values?: Record<string, any>;
  errors?: Record<string, string>;
  onChange?: (qKey: string, field: string, value: string) => void;
}

export const QualificationPanel: React.FC<QualificationPanelProps> = ({
  qualifications,
  isPreview = false,
  values = {},
  errors = {},
  onChange,
}) => (
  <div className={APP_THEME.sectionCard}>
    <div className={APP_THEME.sectionHeader}>
      <span>Qualification Details</span>
      <span className="text-[10px] font-normal opacity-90">
        Convert CGPA to equivalent percentage
      </span>
    </div>
    <div className={APP_THEME.sectionBody}>
      {qualifications.length === 0 ? (
        <p className="text-center text-slate-500 dark:text-slate-400 py-4 text-xs">
          No educational qualifications configured for this post.
        </p>
      ) : (
        qualifications.map((q) => {
          const key = q.q_name.toLowerCase();
          const isDiploma = key === "diploma";
          const v = values[key] || {};

          return (
            <div
              key={q.q_name}
              className="p-3 bg-slate-50/70 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-700/80"
            >
              <p className="text-xs font-semibold text-[#0c0662] dark:text-indigo-300 mb-2">
                {q.q_displayname}
                {q.mendatory && <span className="text-red-500 ml-0.5">*</span>}
              </p>

              {isDiploma ? (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-5">
                    <label className={APP_THEME.label}>
                      Institution Name {q.mendatory && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="text"
                      disabled={isPreview}
                      placeholder="Institution Name"
                      value={isPreview ? "" : v.institution_name || ""}
                      onChange={(e) => onChange?.(key, "institution_name", e.target.value)}
                      className={`${APP_THEME.inputBase} ${errors[`${q.q_name}_institution_name`] ? APP_THEME.inputError : APP_THEME.inputValid} py-1.5`}
                    />
                    {errors[`${q.q_name}_institution_name`] && (
                      <p className="text-[10px] text-red-600 mt-0.5">
                        {errors[`${q.q_name}_institution_name`]}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-4">
                    <label className={APP_THEME.label}>
                      Duration (Months) {q.mendatory && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="text"
                      disabled={isPreview}
                      placeholder="Min 6 months"
                      value={isPreview ? "" : v.duration || ""}
                      onChange={(e) => onChange?.(key, "duration", e.target.value)}
                      className={`${APP_THEME.inputBase} ${errors[`${q.q_name}_duration`] ? APP_THEME.inputError : APP_THEME.inputValid} py-1.5`}
                    />
                    {errors[`${q.q_name}_duration`] && (
                      <p className="text-[10px] text-red-600 mt-0.5">
                        {errors[`${q.q_name}_duration`]}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-3">
                    <label className={APP_THEME.label}>
                      Passing Year {q.mendatory && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="text"
                      disabled={isPreview}
                      maxLength={4}
                      placeholder="YYYY"
                      value={isPreview ? "" : v.yr_passing || ""}
                      onChange={(e) => onChange?.(key, "yr_passing", e.target.value)}
                      className={`${APP_THEME.inputBase} ${errors[`${q.q_name}_yr_passing`] ? APP_THEME.inputError : APP_THEME.inputValid} py-1.5`}
                    />
                    {errors[`${q.q_name}_yr_passing`] && (
                      <p className="text-[10px] text-red-600 mt-0.5">
                        {errors[`${q.q_name}_yr_passing`]}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-5">
                    <label className={APP_THEME.label}>
                      Board / University {q.mendatory && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="text"
                      disabled={isPreview}
                      placeholder="Board / University / School"
                      value={isPreview ? "" : v.board || ""}
                      onChange={(e) => onChange?.(key, "board", e.target.value)}
                      className={`${APP_THEME.inputBase} ${errors[`${q.q_name}_board`] ? APP_THEME.inputError : APP_THEME.inputValid} py-1.5`}
                    />
                    {errors[`${q.q_name}_board`] && (
                      <p className="text-[10px] text-red-600 mt-0.5">
                        {errors[`${q.q_name}_board`]}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label className={APP_THEME.label}>
                      Year {q.mendatory && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="text"
                      disabled={isPreview}
                      maxLength={4}
                      placeholder="YYYY"
                      value={isPreview ? "" : v.yr_passing || ""}
                      onChange={(e) => onChange?.(key, "yr_passing", e.target.value)}
                      className={`${APP_THEME.inputBase} ${errors[`${q.q_name}_yr_passing`] ? APP_THEME.inputError : APP_THEME.inputValid} py-1.5`}
                    />
                    {errors[`${q.q_name}_yr_passing`] && (
                      <p className="text-[10px] text-red-600 mt-0.5">
                        {errors[`${q.q_name}_yr_passing`]}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-3">
                    <label className={APP_THEME.label}>
                      Div / Class {q.mendatory && <span className="text-red-500">*</span>}
                    </label>
                    <select
                      disabled={isPreview}
                      value={isPreview ? "" : v.class || ""}
                      onChange={(e) => onChange?.(key, "class", e.target.value)}
                      className={`${APP_THEME.inputBase} ${errors[`${q.q_name}_class`] ? APP_THEME.inputError : APP_THEME.inputValid} py-1.5`}
                    >
                      <option value="">SELECT</option>
                      <option value="1">1st</option>
                      <option value="2">2nd</option>
                      <option value="3">3rd</option>
                    </select>
                    {errors[`${q.q_name}_class`] && (
                      <p className="text-[10px] text-red-600 mt-0.5">
                        {errors[`${q.q_name}_class`]}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label className={APP_THEME.label}>
                      Percentage {q.mendatory && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="text"
                      disabled={isPreview}
                      placeholder="%"
                      value={isPreview ? "" : v.percent || ""}
                      onChange={(e) => onChange?.(key, "percent", e.target.value)}
                      className={`${APP_THEME.inputBase} ${errors[`${q.q_name}_percent`] ? APP_THEME.inputError : APP_THEME.inputValid} py-1.5`}
                    />
                    {errors[`${q.q_name}_percent`] && (
                      <p className="text-[10px] text-red-600 mt-0.5">
                        {errors[`${q.q_name}_percent`]}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  </div>
);

interface ExperiencePanelProps {
  mandatory: boolean;
  isPreview?: boolean;
  experiences?: any[];
  formValues?: { duration: string; institution: string; nature_of_work: string };
  submitting?: boolean;
  onFormChange?: (field: "duration" | "institution" | "nature_of_work", value: string) => void;
  onAdd?: (e: React.FormEvent) => void;
  onDelete?: (slNo: number) => void;
}

export const ExperiencePanel: React.FC<ExperiencePanelProps> = ({
  mandatory,
  isPreview = false,
  experiences = [],
  formValues = { duration: "", institution: "", nature_of_work: "" },
  submitting = false,
  onFormChange,
  onAdd,
  onDelete,
}) => (
  <div className="space-y-3">
    <div className={APP_THEME.infoBanner}>
      <Info className="w-4 h-4 text-[#090979] dark:text-indigo-400 shrink-0" />
      <span>
        All fields marked with <span className="text-red-500 font-bold">*</span> are mandatory{" "}
        {mandatory
          ? "for this post."
          : "if you have experience. If you don't have experience, proceed to the next step."}
      </span>
    </div>

    <div className={APP_THEME.sectionCard}>
      <div className={APP_THEME.sectionHeader}>
        <span>Candidate Experience {mandatory ? "(Mandatory)" : "(Optional)"}</span>
      </div>
      <div className={APP_THEME.sectionBody}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isPreview) onAdd?.(e);
          }}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
        >
          <div className="sm:col-span-2">
            <label className={APP_THEME.label}>
              Months <span className="text-red-500">*</span>
            </label>
            <input
              disabled={isPreview}
              required={!isPreview}
              value={isPreview ? "" : formValues.duration}
              onChange={(e) => onFormChange?.("duration", e.target.value)}
              placeholder="e.g. 12"
              className={`${APP_THEME.inputBase} ${APP_THEME.inputValid} py-1.5`}
            />
          </div>
          <div className="sm:col-span-4">
            <label className={APP_THEME.label}>
              Name of Office <span className="text-red-500">*</span>
            </label>
            <input
              disabled={isPreview}
              required={!isPreview}
              value={isPreview ? "" : formValues.institution}
              onChange={(e) => onFormChange?.("institution", e.target.value)}
              placeholder="Employer Name"
              className={`${APP_THEME.inputBase} ${APP_THEME.inputValid} py-1.5`}
            />
          </div>
          <div className={isPreview ? "sm:col-span-6" : "sm:col-span-4"}>
            <label className={APP_THEME.label}>
              Post / Nature of Work <span className="text-red-500">*</span>
            </label>
            <input
              disabled={isPreview}
              required={!isPreview}
              value={isPreview ? "" : formValues.nature_of_work}
              onChange={(e) => onFormChange?.("nature_of_work", e.target.value)}
              placeholder="Nature of Work"
              className={`${APP_THEME.inputBase} ${APP_THEME.inputValid} py-1.5`}
            />
          </div>
          {!isPreview && (
            <div className="sm:col-span-2">
              <button type="submit" disabled={submitting} className={`w-full ${APP_THEME.accentBtn} py-2`}>
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          )}
        </form>

        <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
          <table className="w-full table-fixed text-xs text-left">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] uppercase">
              <tr>
                <th className="w-[8%] px-2.5 py-2 text-center">Sl.</th>
                <th className="w-[30%] px-2.5 py-2">Office / Employer</th>
                <th className="w-[34%] px-2.5 py-2">Nature of Work</th>
                <th className="w-[16%] px-2.5 py-2 text-center">Months</th>
                <th className="w-[12%] px-2.5 py-2 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700 bg-white dark:bg-slate-900">
              {experiences.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-4 text-center text-slate-400 italic">
                    {isPreview
                      ? "Candidate entries will appear here during application submission."
                      : "No experience entries added yet."}
                  </td>
                </tr>
              ) : (
                experiences.map((exp, idx) => (
                  <tr key={exp.sl_no || idx}>
                    <td className="px-2.5 py-2 text-center">{idx + 1}</td>
                    <td className="px-2.5 py-2 break-words">{exp.institution}</td>
                    <td className="px-2.5 py-2 break-words">{exp.nature_of_work}</td>
                    <td className="px-2.5 py-2 text-center">{exp.duration}</td>
                    <td className="px-2.5 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => onDelete?.(exp.sl_no)}
                        className="text-rose-600 hover:text-rose-800 dark:text-rose-400"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
);

interface DocumentsPanelProps {
  documents: Array<{ docname: string; doc_display: string; mendatory: boolean; doc_size: number; slno?: number }>;
  isPreview?: boolean;
  uploadedDocs?: Record<string, string>;
  uploadingField?: string | null;
  onUpload?: (docname: string, docSize: number, e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const DocumentsPanel: React.FC<DocumentsPanelProps> = ({
  documents,
  isPreview = false,
  uploadedDocs = {},
  uploadingField = null,
  onUpload,
}) => (
  <div className="space-y-3">
    <div className={APP_THEME.infoBanner}>
      <Info className="w-4 h-4 text-[#090979] dark:text-indigo-400 shrink-0" />
      <span>
        Allowed file types: <strong>JPG / JPEG / PNG</strong> for photo and signature, and{" "}
        <strong>JPG / JPEG / PNG / PDF</strong> for all other documents.
      </span>
    </div>

    <div className={APP_THEME.sectionCard}>
      <div className={APP_THEME.sectionHeader}>
        <span>Upload Documents</span>
      </div>
      <div className={APP_THEME.sectionBody}>
        {documents.length === 0 ? (
          <p className="text-center text-slate-500 dark:text-slate-400 py-4 text-xs">
            No documents configured for this post.
          </p>
        ) : (
          documents.map((doc) => {
            const key = doc.docname.toLowerCase();
            const isPhotoOrSign = ["photo", "signature"].includes(key);
            const maxKb = getMaxKb(doc.docname, doc.doc_size);
            const accept = isPhotoOrSign ? ".jpg,.jpeg,.png" : ".jpg,.jpeg,.png,.pdf";
            const typeBadge = isPhotoOrSign ? "JPG / PNG" : "PDF / JPG / PNG";
            const isUploaded = Boolean(uploadedDocs[key]);

            return (
              <div
                key={`${doc.slno ?? ""}-${doc.docname}`}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40"
              >
                <div className="sm:col-span-5">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 uppercase break-words">
                    {doc.doc_display}
                    {doc.mendatory && <span className="text-red-500 ml-1">*</span>}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    Max size: {maxKb} KB &bull; {typeBadge}
                  </p>
                </div>

                <div className="sm:col-span-7 flex items-center justify-end gap-2">
                  {isPreview ? (
                    <div className="w-full flex items-center justify-between gap-2 px-3 py-2 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-400 text-[11px]">
                      <span className="inline-flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        Browse file (preview only)
                      </span>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-[#0c0662] dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800">
                        {typeBadge}
                      </span>
                    </div>
                  ) : (
                    <>
                      {isUploaded && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Uploaded
                        </span>
                      )}
                      <label className={`${APP_THEME.accentBtn} cursor-pointer px-3.5 py-2`}>
                        {uploadingField === doc.docname ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        {isUploaded ? "Replace" : "Upload"}
                        <input
                          type="file"
                          accept={accept}
                          className="hidden"
                          onChange={(e) => onUpload?.(doc.docname, doc.doc_size, e)}
                        />
                      </label>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  </div>
);
