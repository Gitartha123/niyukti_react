import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import DOMPurify from "dompurify";
import { toast } from "react-toastify";
import {
  Loader2,
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Info,
  CheckCircle2,
} from "lucide-react";
import {
  getCandidatePostsApi,
  getCandidateInstructionsApi,
  getCandidateFormSchemaApi,
  saveCandidateBasicInfoApi,
  getCandidateApplicationApi,
  saveCandidateQualificationsApi,
  saveCandidateExperienceApi,
  deleteCandidateExperienceApi,
  uploadCandidateDocumentApi,
  submitCandidateApplicationApi,
  saveCandidateToken,
  getCandidateToken,
} from "../../../api/candidateApi";
import type { ApplicationPreviewData, PreviewField, PreviewPost } from "../../../api/recruitmentApi";
import {
  APP_THEME,
  buildFormSteps,
  ApplicationFormStepper,
  BasicInfoSectionCard,
  QualificationPanel,
  ExperiencePanel,
  DocumentsPanel,
  getMaxKb,
  type FormTabKey,
} from "../../../components/ApplicationForm/ApplicationFormView";
import CandidateAcknowledgement from "./CandidateAcknowledgement";

type WizardStage =
  | "post_select"
  | "instructions"
  | "basic"
  | "qualification"
  | "experience"
  | "documents"
  | "acknowledgement";

const FORM_STAGES: FormTabKey[] = ["basic", "qualification", "experience", "documents"];

const CandidateApplyWizard: React.FC = () => {
  const { slug, rid } = useParams<{ slug?: string; rid?: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const identifier = rid || slug || "";
  const homePath = slug && rid ? `/${slug}/${rid}` : `/recruitment/${identifier}`;

  const [stage, setStage] = useState<WizardStage>("post_select");
  const [completedKeys, setCompletedKeys] = useState<FormTabKey[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [officeName, setOfficeName] = useState("");
  const [posts, setPosts] = useState<PreviewPost[]>([]);
  const [selectedPostCode, setSelectedPostCode] = useState<number>(0);
  const [instructionHtml, setInstructionHtml] = useState("");
  const [schema, setSchema] = useState<ApplicationPreviewData | null>(null);

  const [token, setToken] = useState<string | null>(() => getCandidateToken(identifier));
  const [regNo, setRegNo] = useState<number | null>(null);

  // Basic Info form values
  const [basicValues, setBasicValues] = useState<Record<string, any>>({});
  const [mobileConfirm, setMobileConfirm] = useState("");
  const [emailConfirm, setEmailConfirm] = useState("");

  // Qualifications state
  const [qualValues, setQualValues] = useState<Record<string, any>>({});

  // Experience state
  const [experiences, setExperiences] = useState<any[]>([]);
  const [expForm, setExpForm] = useState({ duration: "", institution: "", nature_of_work: "" });

  // Documents state
  const [applicableDocs, setApplicableDocs] = useState<any[]>([]);
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, string>>({});
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const markCompleted = useCallback((key: FormTabKey) => {
    setCompletedKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }, []);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getCandidatePostsApi(identifier);
      if (res?.success && res.data) {
        setOfficeName(res.data.office_name || "");
        setPosts(res.data.posts || []);
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Online application is not available for this recruitment."
      );
    } finally {
      setLoading(false);
    }
  }, [identifier]);

  const hydrateFromApplication = useCallback(
    async (activeToken: string) => {
      try {
        const res = await getCandidateApplicationApi(identifier, activeToken);
        if (res?.success && res.data) {
          const d = res.data;
          setRegNo(d.reg_no);
          setSelectedPostCode(d.post_code);
          const info = d.cand_info || {};
          setBasicValues(info);
          if (info.mobile) setMobileConfirm(String(info.mobile));
          if (info.email) setEmailConfirm(String(info.email));

          const qMap: Record<string, any> = {};
          for (const q of d.qualifications || []) {
            qMap[String(q.course_name).toLowerCase()] = {
              q_name: q.course_name,
              board: q.board || "",
              institution_name: q.institution_name || "",
              yr_passing: q.yr_passing ? String(q.yr_passing) : "",
              class: q.class ? String(q.class) : "",
              percent: q.percent ? String(q.percent) : "",
              duration: q.duration ? String(q.duration) : "",
            };
          }
          setQualValues(qMap);
          setExperiences(d.experiences || []);
          setApplicableDocs(d.applicable_documents || []);
          const upMap: Record<string, string> = {};
          for (const u of d.uploads || []) {
            upMap[String(u.field_name).toLowerCase()] = u.file_path;
          }
          setUploadedDocs(upMap);

          const done: FormTabKey[] = [];
          if (d.reg_no) done.push("basic");
          if ((d.qualifications || []).length > 0) done.push("qualification");
          if ((d.experiences || []).length > 0) done.push("experience");
          if (d.application_completed) done.push("documents");
          setCompletedKeys(done);

          const schemaRes = await getCandidateFormSchemaApi(identifier, d.post_code);
          if (schemaRes?.success) setSchema(schemaRes.data);

          if (d.application_completed) {
            setStage("acknowledgement");
          } else {
            setStage("basic");
          }
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || "Could not load saved application.");
      }
    },
    [identifier]
  );

  useEffect(() => {
    const isResume = searchParams.get("resume") === "1";
    const savedTok = getCandidateToken(identifier);
    if (isResume && savedTok) {
      setToken(savedTok);
      setLoading(true);
      Promise.all([loadPosts(), hydrateFromApplication(savedTok)]).finally(() => setLoading(false));
    } else {
      loadPosts();
    }
  }, [identifier, searchParams, loadPosts, hydrateFromApplication]);

  const formSteps = useMemo(
    () => buildFormSteps(Boolean(schema?.experience_step)),
    [schema?.experience_step]
  );

  const selectedPostObj = useMemo(
    () =>
      posts.find((p) => p.post_code === selectedPostCode) ||
      schema?.selected_post ||
      null,
    [posts, selectedPostCode, schema?.selected_post]
  );

  const handleStepperSelect = (key: FormTabKey) => {
    if (key === stage) return;
    if (key === "basic" || completedKeys.includes(key)) {
      setStage(key);
    }
  };

  const handleProceedFromPost = async () => {
    if (!selectedPostCode) {
      toast.error("Please select a post to apply for.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getCandidateInstructionsApi(identifier, selectedPostCode);
      if (res?.success) {
        setInstructionHtml(DOMPurify.sanitize(res.data.instruction_html || ""));
        setStage("instructions");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load instructions.");
    } finally {
      setLoading(false);
    }
  };

  const handleProceedFromInstructions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getCandidateFormSchemaApi(identifier, selectedPostCode);
      if (res?.success && res.data) {
        setSchema(res.data);
        setStage("basic");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load application form.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAddress = (
    targetPrefix: "pe_" | "pb_" | "f_",
    sourcePrefix: "pr_" | "pe_" | "pb_"
  ) => {
    const suffixes = ["locality", "vill", "po", "ps", "dist", "state", "pin"];
    setBasicValues((prev) => {
      const next = { ...prev };
      for (const s of suffixes) {
        next[`${targetPrefix}${s}`] = prev[`${sourcePrefix}${s}`] || "";
      }
      return next;
    });
  };

  const handleSaveBasicInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    try {
      const res = await saveCandidateBasicInfoApi(
        identifier,
        {
          post_code: selectedPostCode,
          fields: basicValues,
          mobile_confirm: mobileConfirm,
          email_confirm: emailConfirm,
        },
        token
      );
      if (res?.success && res.data) {
        setToken(res.data.candidate_token);
        saveCandidateToken(identifier, res.data.candidate_token);
        setRegNo(res.data.reg_no);
        markCompleted("basic");
        toast.success(res.message);
        // Load fresh applicable docs for Step 6
        const stateRes = await getCandidateApplicationApi(identifier, res.data.candidate_token);
        if (stateRes?.success) {
          setApplicableDocs(stateRes.data.applicable_documents || []);
        }
        setStage("qualification");
      }
    } catch (err: any) {
      if (err?.response?.data?.fieldErrors) setFieldErrors(err.response.data.fieldErrors);
      toast.error(err?.response?.data?.message || "Please check all required fields.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveQualifications = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setFieldErrors({});
    try {
      const list = (schema?.qualifications || []).map((q) => {
        const key = q.q_name.toLowerCase();
        const v = qualValues[key] || {};
        return {
          q_name: q.q_name,
          board: v.board || "",
          institution_name: v.institution_name || "",
          yr_passing: v.yr_passing || "",
          class: v.class || "",
          percent: v.percent || "",
          duration: v.duration || "",
        };
      });
      await saveCandidateQualificationsApi(identifier, token, list);
      markCompleted("qualification");
      toast.success("Qualifications saved.");
      if (schema?.experience_step) {
        setStage("experience");
      } else {
        setStage("documents");
      }
    } catch (err: any) {
      if (err?.response?.data?.fieldErrors) setFieldErrors(err.response.data.fieldErrors);
      toast.error(err?.response?.data?.message || "Failed to save qualifications.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    try {
      await saveCandidateExperienceApi(identifier, token, expForm);
      const st = await getCandidateApplicationApi(identifier, token);
      if (st?.success) setExperiences(st.data.experiences || []);
      setExpForm({ duration: "", institution: "", nature_of_work: "" });
      toast.success("Experience added.");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to add experience.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExperience = async (slNo: number) => {
    if (!token) return;
    try {
      await deleteCandidateExperienceApi(identifier, token, slNo);
      setExperiences((prev) => prev.filter((x) => x.sl_no !== slNo));
      toast.success("Experience deleted.");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete experience.");
    }
  };

  const handleFileUpload = (
    docname: string,
    docSize: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    const isPhotoOrSign = ["photo", "signature"].includes(docname.toLowerCase());
    const allowed = isPhotoOrSign ? ["jpg", "jpeg", "png"] : ["jpg", "jpeg", "png", "pdf"];
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const maxKb = getMaxKb(docname, docSize);

    if (!allowed.includes(ext)) {
      toast.error(`Allowed types: ${allowed.join(", ").toUpperCase()}`);
      e.target.value = "";
      return;
    }
    if (file.size > maxKb * 1024) {
      toast.error(`File exceeds max size of ${maxKb} KB.`);
      e.target.value = "";
      return;
    }

    setUploadingField(docname);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await uploadCandidateDocumentApi(identifier, token, {
          field_name: docname,
          file_name: file.name,
          file_data: String(reader.result || ""),
        });
        if (res?.success) {
          setUploadedDocs((prev) => ({ ...prev, [docname.toLowerCase()]: res.data.file_path }));
          toast.success(`${docname} uploaded.`);
        }
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Upload failed.");
      } finally {
        setUploadingField(null);
        e.target.value = "";
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFinalSubmit = async () => {
    if (!token) return;
    setSubmitting(true);
    try {
      const res = await submitCandidateApplicationApi(identifier, token);
      if (res?.success) {
        markCompleted("documents");
        toast.success(res.message);
        setStage("acknowledgement");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Could not submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  const getOptions = (field: PreviewField) => {
    if (!schema) return [];
    if (field.dropdown_src === "rcategory") return schema.rcategory_options || [];
    if (field.dropdown_src === "exam_language") return schema.lang_options || [];
    if (field.dropdown_src === "exam_center") return schema.center_options || [];
    return schema.dropdowns?.[field.fieldname] || [];
  };

  if (loading && stage === "post_select" && posts.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#090979] dark:text-indigo-400 mr-2" />
        <span className="text-sm text-slate-600 dark:text-slate-300">
          Loading application form...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900 rounded-xl p-6 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
          <p className="text-sm text-slate-700 dark:text-slate-200">{error}</p>
          <button
            type="button"
            onClick={() => navigate(homePath)}
            className={APP_THEME.primaryBtn}
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Recruitment
          </button>
        </div>
      </div>
    );
  }

  const docsToRender = applicableDocs.length > 0 ? applicableDocs : schema?.documents || [];
  const isFormStage = FORM_STAGES.includes(stage as FormTabKey);

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-[75vh] py-5 px-4">
      <div className="max-w-5xl mx-auto space-y-4">
        {/* Top Header Banner matching Niyukti theme & Preview modal */}
        <div className={`${APP_THEME.headerBanner} p-4 border-b-2 border-[#ff7642] print:hidden`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-white truncate">
                {officeName || schema?.header_text || "Online Application Form"}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-indigo-100">
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/10 border border-white/20 font-mono">
                  ID: {identifier}
                </span>
                {regNo ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#ff7642] text-white font-mono font-bold shadow-sm">
                    Reg. No.: {regNo}
                  </span>
                ) : null}
                {selectedPostObj && (
                  <span className="text-indigo-100/90">
                    Post: <strong className="text-white">{selectedPostObj.post_name}</strong>
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate(homePath)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/25 transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
          </div>
        </div>

        {/* Shared Stepper during active form stages */}
        {isFormStage && schema && (
          <ApplicationFormStepper
            steps={formSteps}
            activeKey={stage as FormTabKey}
            completedKeys={completedKeys}
            onSelect={handleStepperSelect}
            interactive={true}
          />
        )}

        {/* STAGE 1: Post Select */}
        {stage === "post_select" && (
          <div className={APP_THEME.sectionCard}>
            <div className={APP_THEME.sectionHeader}>
              <span>Select Post to Apply</span>
              <span className="text-[10px] font-normal opacity-90">Step 1</span>
            </div>
            <div className={`${APP_THEME.sectionBody} p-5 space-y-4`}>
              <div className={APP_THEME.infoBanner}>
                <Info className="w-4 h-4 text-[#090979] dark:text-indigo-400 shrink-0" />
                <span>
                  All fields marked with <span className="text-red-500 font-bold">*</span> are
                  mandatory.
                </span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Post Applying For <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedPostCode || ""}
                  onChange={(e) => setSelectedPostCode(Number(e.target.value))}
                  className={`${APP_THEME.inputBase} ${APP_THEME.inputValid} py-2.5 text-sm`}
                >
                  <option value="">Click here to select a post</option>
                  {posts.map((p) => (
                    <option key={p.post_code} value={p.post_code}>
                      {p.post_name} ({p.total_vacancy} Vacancies)
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  disabled={loading || !selectedPostCode}
                  onClick={handleProceedFromPost}
                  className={APP_THEME.primaryBtn}
                >
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Proceed to Next Step <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 2: Instructions */}
        {stage === "instructions" && (
          <div className={APP_THEME.sectionCard}>
            <div className={APP_THEME.sectionHeader}>
              <span>Important Instructions</span>
              <span className="text-[10px] font-normal opacity-90">
                Please read carefully before proceeding
              </span>
            </div>
            <div className={`${APP_THEME.sectionBody} p-5 space-y-4`}>
              <div
                className="prose prose-sm max-w-none p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 max-h-[55vh] overflow-y-auto"
                dangerouslySetInnerHTML={{
                  __html: instructionHtml || "<p>Please fill all details carefully.</p>",
                }}
              />
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setStage("post_select")}
                  className={APP_THEME.secondaryBtn}
                >
                  <ChevronLeft className="w-4 h-4" /> Go Back
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleProceedFromInstructions}
                  className={APP_THEME.primaryBtn}
                >
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Proceed Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STAGE 3: Basic Info (Shared component) */}
        {stage === "basic" && schema && (
          <form onSubmit={handleSaveBasicInfo} className="space-y-3">
            {schema.sections.map((section) => {
              const sectionFields = schema.fields.filter((f) => f.sec_id === section.sec_id);
              return (
                <BasicInfoSectionCard
                  key={section.sec_id}
                  section={section}
                  fields={sectionFields}
                  getOptions={getOptions}
                  isPreview={false}
                  values={basicValues}
                  errors={fieldErrors}
                  mobileConfirm={mobileConfirm}
                  emailConfirm={emailConfirm}
                  onFieldChange={(name, value) =>
                    setBasicValues((p) => ({ ...p, [name]: value }))
                  }
                  onMobileConfirmChange={setMobileConfirm}
                  onEmailConfirmChange={setEmailConfirm}
                  onCopyAddress={handleCopyAddress}
                />
              );
            })}

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setStage("instructions")}
                className={APP_THEME.secondaryBtn}
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button type="submit" disabled={submitting} className={APP_THEME.primaryBtn}>
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Save &amp; Proceed to Qualification
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STAGE 4: Qualifications (Shared component) */}
        {stage === "qualification" && schema && (
          <form onSubmit={handleSaveQualifications} className="space-y-3">
            <QualificationPanel
              qualifications={schema.qualifications}
              isPreview={false}
              values={qualValues}
              errors={fieldErrors}
              onChange={(qKey, field, value) =>
                setQualValues((prev) => ({
                  ...prev,
                  [qKey]: { ...prev[qKey], [field]: value },
                }))
              }
            />

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setStage("basic")}
                className={APP_THEME.secondaryBtn}
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button type="submit" disabled={submitting} className={APP_THEME.primaryBtn}>
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Save &amp; Proceed Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STAGE 5: Experience (Shared component) */}
        {stage === "experience" && schema && (
          <div className="space-y-3">
            <ExperiencePanel
              mandatory={Boolean(schema.experience_mandetory)}
              isPreview={false}
              experiences={experiences}
              formValues={expForm}
              submitting={submitting}
              onFormChange={(field, value) =>
                setExpForm((p) => ({ ...p, [field]: value }))
              }
              onAdd={handleAddExperience}
              onDelete={handleDeleteExperience}
            />

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setStage("qualification")}
                className={APP_THEME.secondaryBtn}
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={() => {
                  markCompleted("experience");
                  setStage("documents");
                }}
                className={APP_THEME.primaryBtn}
              >
                Proceed to Documents <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 6: Documents (Shared component) */}
        {stage === "documents" && (
          <div className="space-y-3">
            <DocumentsPanel
              documents={docsToRender}
              isPreview={false}
              uploadedDocs={uploadedDocs}
              uploadingField={uploadingField}
              onUpload={handleFileUpload}
            />

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setStage(schema?.experience_step ? "experience" : "qualification")}
                className={APP_THEME.secondaryBtn}
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinalSubmit}
                className={APP_THEME.successBtn}
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                Submit Application
              </button>
            </div>
          </div>
        )}

        {/* STAGE 7: Acknowledgement Receipt */}
        {stage === "acknowledgement" && token && (
          <CandidateAcknowledgement
            rid={identifier}
            token={token}
            onBackHome={() => navigate(homePath)}
          />
        )}
      </div>
    </div>
  );
};

export default CandidateApplyWizard;
