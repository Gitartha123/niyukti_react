import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Loader2, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import {
  getApplicationPreviewApi,
  type ApplicationPreviewData,
  type PreviewField,
  type PreviewSelectOption,
} from "../../../../api/recruitmentApi";
import {
  APP_THEME,
  buildFormSteps,
  ApplicationFormStepper,
  BasicInfoSectionCard,
  QualificationPanel,
  ExperiencePanel,
  DocumentsPanel,
  type FormTabKey,
} from "../../../../components/ApplicationForm/ApplicationFormView";

interface ApplicationFormPreviewProps {
  recId: number;
}

const ApplicationFormPreview: React.FC<ApplicationFormPreviewProps> = ({ recId }) => {
  const [data, setData] = useState<ApplicationPreviewData | null>(null);
  const [selectedPostCode, setSelectedPostCode] = useState<number | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<FormTabKey>("basic");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadPreview = useCallback(
    async (postCode?: number) => {
      if (!recId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await getApplicationPreviewApi(recId, postCode);
        if (res?.success && res.data) {
          setData(res.data);
          if (!postCode && res.data.selected_post) {
            setSelectedPostCode(res.data.selected_post.post_code);
          }
          // If experience step is disabled for newly selected post while on experience tab, move back to basic
          if (!res.data.experience_step) {
            setActiveTab((prev) => (prev === "experience" ? "basic" : prev));
          }
        }
      } catch (err: any) {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load application form preview."
        );
      } finally {
        setLoading(false);
      }
    },
    [recId]
  );

  useEffect(() => {
    loadPreview(selectedPostCode);
  }, [recId, selectedPostCode, loadPreview]);

  // Stepper tabs shared with live /apply wizard
  const previewSteps = useMemo(
    () => buildFormSteps(Boolean(data?.experience_step)),
    [data?.experience_step]
  );

  const currentIdx = previewSteps.findIndex((s) => s.key === activeTab);

  const getDropdownOptions = (field: PreviewField): PreviewSelectOption[] => {
    if (!data) return [];
    if (field.dropdown_src === "rcategory") return data.rcategory_options || [];
    if (field.dropdown_src === "exam_language") return data.lang_options || [];
    if (field.dropdown_src === "exam_center") return data.center_options || [];
    return data.dropdowns?.[field.fieldname] || [];
  };

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-[#090979] dark:text-indigo-400 mr-2" />
        <span className="text-sm text-slate-600 dark:text-slate-300">
          Loading application form preview...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg flex items-center gap-2 text-sm text-red-700 dark:text-red-400">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-3 text-xs">
      {/* Top Preview Header Banner matching Niyukti theme & live /apply page */}
      <div className={`${APP_THEME.headerBanner} p-3.5 border-b-2 border-[#ff7642]`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#ff7642] text-white text-[10px] font-bold uppercase tracking-wide shadow-sm">
                Preview Only
              </span>
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                {data.header_text || data.office_name || "Application Preview"}
              </h2>
            </div>
            <p className="text-[11px] text-indigo-100/90 mt-1">
              Application for the post of{" "}
              <strong className="text-white">
                {data.selected_post?.post_name || "-"}
              </strong>{" "}
              &bull; Fields marked with <span className="text-[#ff9c75] font-bold">*</span> are mandatory.
            </p>
          </div>

          {data.posts.length > 0 && (
            <div className="flex items-center gap-2 shrink-0">
              <label
                htmlFor="preview_post_select"
                className="text-[11px] font-semibold text-indigo-100 whitespace-nowrap"
              >
                Post:
              </label>
              <select
                id="preview_post_select"
                value={selectedPostCode || data.selected_post?.post_code || ""}
                onChange={(e) => {
                  const nextCode = Number(e.target.value);
                  if (!isNaN(nextCode) && nextCode > 0) {
                    setSelectedPostCode(nextCode);
                  }
                }}
                className="rounded-lg border border-white/30 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 max-w-[210px] focus:outline-none focus:ring-2 focus:ring-[#ff7642]"
              >
                {data.posts.map((p) => (
                  <option key={p.post_code} value={p.post_code}>
                    {p.post_name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Shared Stepper */}
      <ApplicationFormStepper
        steps={previewSteps}
        activeKey={activeTab}
        onSelect={setActiveTab}
        interactive={true}
      />

      {/* Content Panel */}
      <div className="max-h-[54vh] overflow-y-auto space-y-3 pr-1">
        {loading && (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="w-5 h-5 animate-spin text-[#090979] dark:text-indigo-400 mr-2" />
            <span className="text-xs text-slate-500">Refreshing preview...</span>
          </div>
        )}

        {/* TAB 1: BASIC INFO */}
        {!loading && activeTab === "basic" && (
          <div className="space-y-3">
            {data.sections.length === 0 ? (
              <div className="p-6 text-center text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900">
                No enabled form sections found for this post.
              </div>
            ) : (
              data.sections.map((section) => {
                const sectionFields = data.fields.filter(
                  (f) => f.sec_id === section.sec_id
                );
                return (
                  <BasicInfoSectionCard
                    key={section.sec_id}
                    section={section}
                    fields={sectionFields}
                    getOptions={getDropdownOptions}
                    isPreview={true}
                  />
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: EDUCATION QUALIFICATION */}
        {!loading && activeTab === "qualification" && (
          <QualificationPanel
            qualifications={data.qualifications}
            isPreview={true}
          />
        )}

        {/* TAB 3: CANDIDATE EXPERIENCE */}
        {!loading && activeTab === "experience" && data.experience_step && (
          <ExperiencePanel
            mandatory={Boolean(data.experience_mandetory)}
            isPreview={true}
          />
        )}

        {/* TAB 4 (or 3): DOCUMENT UPLOADS */}
        {!loading && activeTab === "documents" && (
          <DocumentsPanel documents={data.documents} isPreview={true} />
        )}
      </div>

      {/* Step Navigation Footer */}
      <div className="flex items-center justify-between pt-2.5 border-t border-slate-200 dark:border-slate-700">
        <button
          type="button"
          disabled={currentIdx <= 0}
          onClick={() => {
            if (currentIdx > 0) setActiveTab(previewSteps[currentIdx - 1].key);
          }}
          className={APP_THEME.secondaryBtn}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Previous
        </button>

        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Step {currentIdx + 1} of {previewSteps.length}
        </span>

        <button
          type="button"
          disabled={currentIdx >= previewSteps.length - 1}
          onClick={() => {
            if (currentIdx < previewSteps.length - 1) {
              setActiveTab(previewSteps[currentIdx + 1].key);
            }
          }}
          className={APP_THEME.primaryBtn}
        >
          Proceed to Next Step
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default ApplicationFormPreview;
