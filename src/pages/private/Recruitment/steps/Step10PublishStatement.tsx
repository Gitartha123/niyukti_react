import React, { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "react-toastify";
import {
  Megaphone,
  Laptop,
  Download,
  Plus,
  Edit2,
  Trash2,
  Eye,
  ExternalLink,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  Globe,
  FileText,
  Upload,
  CheckCircle2,
  XCircle,
  Info,
  ArrowLeft,
  Send,
  Ban,
} from "lucide-react";
import Button from "../../../../components/Button/Button";
import FormInput from "../../../../components/Forms/ForminputText";
import FormSelect from "../../../../components/Forms/ForminputSelect";
import FormInputDate from "../../../../components/Forms/FormInputDate";
import Modal from "../../../../components/Modal/Modal";
import { confirmAction } from "../../../../utils/toastUtils";
import {
  getDashboardLinksApi,
  createDashboardLinkApi,
  updateDashboardLinkApi,
  deleteDashboardLinkApi,
  getDashboardLinkFileBlobApi,
  publishRecruitmentApi,
  unpublishRecruitmentApi,
  type DashboardLinkItem,
  type DashboardLinkRecruitmentInfo,
} from "../../../../api/recruitmentApi";
import ApplicationFormPreview from "./ApplicationFormPreview";

interface Step10Props {
  step1Data?: any;
  initialData?: any;
  onFinish: () => void;
  onBack: () => void;
}

interface LinkFormState {
  sl?: number;
  link_name: string;
  link_desc: string;
  link_enabled: string;
  enable_date: string;
  stop_date: string;
  link_icon: string;
  link_type: "url" | "file";
  manual_link: string;
  file_name: string;
  file_data: string;
  existing_is_file: boolean;
  existing_link: string;
}

const INITIAL_FORM_STATE: LinkFormState = {
  link_name: "",
  link_desc: "",
  link_enabled: "1",
  enable_date: "",
  stop_date: "",
  link_icon: "fa fa-bullhorn",
  link_type: "url",
  manual_link: "",
  file_name: "",
  file_data: "",
  existing_is_file: false,
  existing_link: "",
};

const ICON_OPTIONS = [
  { value: "fa fa-bullhorn", label: "Notice / Announcement" },
  { value: "fa fa-laptop", label: "Form Entry" },
  { value: "fa fa-download", label: "Download" },
];

const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "pdf"];
const MIN_FILE_SIZE_BYTES = 50;
const MAX_FILE_SIZE_BYTES = 5000 * 1024; // 5000 KB (~5 MB)

const renderLinkIcon = (iconClass: string) => {
  switch (iconClass) {
    case "fa fa-laptop":
      return <Laptop className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />;
    case "fa fa-download":
      return <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
    case "fa fa-bullhorn":
    default:
      return <Megaphone className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
  }
};

const formatDateTimeParts = (value?: string | null): { date: string; time: string } => {
  if (!value) return { date: "-", time: "" };
  const d = new Date(value);
  if (isNaN(d.getTime())) return { date: String(value), time: "" };
  return {
    date: d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    time: d.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
};

const formatDateTimeDisplay = (value?: string | null): string => {
  const { date, time } = formatDateTimeParts(value);
  return time ? `${date}, ${time}` : date;
};

const formatDateTimeInput = (value?: string | null): string => {
  if (!value) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) {
    return value.slice(0, 16);
  }
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const getTodayMinDateTime = (): string => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T00:00`;
};

const isSafeHref = (url: string): boolean => {
  if (!url) return false;
  return /^(https?:\/\/|\/)/i.test(url.trim());
};

const Step10PublishStatement: React.FC<Step10Props> = ({
  step1Data,
  initialData,
  onFinish,
  onBack,
}) => {
  const recId = useMemo(() => {
    const param = new URLSearchParams(window.location.search).get("recId");
    const raw = step1Data?.rec_id || initialData?.rec_id || param;
    const parsed = Number(raw);
    return !isNaN(parsed) && parsed > 0 ? parsed : 0;
  }, [step1Data, initialData]);

  const [links, setLinks] = useState<DashboardLinkItem[]>([]);
  const [recruitment, setRecruitment] = useState<DashboardLinkRecruitmentInfo | null>(null);
  const [isPublished, setIsPublished] = useState<boolean>(false);
  const [publicUrl, setPublicUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  // Add / Edit Link Modal state
  const [linkModalOpen, setLinkModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [formState, setFormState] = useState<LinkFormState>(INITIAL_FORM_STATE);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submittingLink, setSubmittingLink] = useState<boolean>(false);
  const [readingFile, setReadingFile] = useState<boolean>(false);

  // File Preview Modal state
  const [fileModalOpen, setFileModalOpen] = useState<boolean>(false);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [filePreviewType, setFilePreviewType] = useState<string>("");
  const [filePreviewName, setFilePreviewName] = useState<string>("");
  const [loadingFilePreview, setLoadingFilePreview] = useState<boolean>(false);

  // Publish / Un-Publish Confirmation Modal state
  const [publishModalOpen, setPublishModalOpen] = useState<boolean>(false);
  const [publishAction, setPublishAction] = useState<"publish" | "unpublish">("publish");
  const [processingPublish, setProcessingPublish] = useState<boolean>(false);

  // Application Preview Modal state
  const [previewModalOpen, setPreviewModalOpen] = useState<boolean>(false);

  const fetchDashboardLinks = useCallback(async () => {
    if (!recId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getDashboardLinksApi(recId);
      if (res?.success && res.data) {
        setLinks(res.data.links || []);
        setIsPublished(Boolean(res.data.is_published));
        setRecruitment(res.data.recruitment || null);
        const generatedPath = res.data.recruitment?.public_url_generated || "";
        const fallbackPreview = generatedPath
          ? `${window.location.origin}${generatedPath}`
          : "";
        setPublicUrl(res.data.public_url || fallbackPreview);
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message || err?.message || "Failed to load applicant dashboard links."
      );
    } finally {
      setLoading(false);
    }
  }, [recId]);

  useEffect(() => {
    fetchDashboardLinks();
  }, [fetchDashboardLinks]);

  // Clean up object URL on unmount or close
  const closeFileModal = useCallback(() => {
    setFileModalOpen(false);
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
      setFilePreviewUrl(null);
    }
    setFilePreviewType("");
    setFilePreviewName("");
  }, [filePreviewUrl]);

  useEffect(() => {
    return () => {
      if (filePreviewUrl) {
        URL.revokeObjectURL(filePreviewUrl);
      }
    };
  }, [filePreviewUrl]);

  const recruitmentDisplayUrl = useMemo(() => {
    const rawGenerated = (recruitment?.public_url_generated || "").trim();
    const rawUserDefined = (recruitment?.public_url_userdefined || "").trim();
    const rid = (recruitment?.rid || "").trim();

    if (/^https?:\/\//i.test(rawGenerated)) {
      return rawGenerated;
    }

    if (rawGenerated) {
      return `${window.location.origin}${rawGenerated.startsWith("/") ? "" : "/"}${rawGenerated}`;
    }

    const slug = !rawUserDefined || /^https?:\/\//i.test(rawUserDefined)
      ? "recruitment"
      : rawUserDefined.replace(/^\/+|\/+$/g, "");

    if (rid) {
      return `${window.location.origin}/${slug}/${rid}`;
    }
    return publicUrl || `${window.location.origin}/${slug}`;
  }, [recruitment, publicUrl]);

  const handleCopyUrl = async () => {
    const target = recruitmentDisplayUrl || publicUrl;
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target);
      setCopiedUrl(true);
      toast.success("Recruitment URL copied to clipboard!");
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      toast.info(target);
    }
  };

  // Open Add Link modal
  const openAddModal = () => {
    setModalMode("add");
    setFormState(INITIAL_FORM_STATE);
    setFormErrors({});
    setLinkModalOpen(true);
  };

  // Open Edit Link modal
  const openEditModal = (item: DashboardLinkItem) => {
    setModalMode("edit");
    setFormState({
      sl: item.sl,
      link_name: item.link_name || "",
      link_desc: item.link_desc || "",
      link_enabled: item.link_enabled ? "1" : "0",
      enable_date: formatDateTimeInput(item.enable_date),
      stop_date: formatDateTimeInput(item.stop_date),
      link_icon: item.link_icon || "fa fa-bullhorn",
      link_type: item.is_file ? "file" : "url",
      manual_link: item.is_file ? "" : item.link || "",
      file_name: "",
      file_data: "",
      existing_is_file: item.is_file,
      existing_link: item.link || "",
    });
    setFormErrors({});
    setLinkModalOpen(true);
  };

  // Handle file selection and convert to base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFormState((prev) => ({ ...prev, file_name: "", file_data: "" }));
      return;
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setFormErrors((prev) => ({
        ...prev,
        file_data: "Invalid file type. Allowed types: jpg, png, jpeg, pdf.",
      }));
      e.target.value = "";
      return;
    }
    if (file.size < MIN_FILE_SIZE_BYTES) {
      setFormErrors((prev) => ({
        ...prev,
        file_data: "File is too small or empty (minimum 50 bytes).",
      }));
      e.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFormErrors((prev) => ({
        ...prev,
        file_data: "File size exceeds 5000 KB (~5 MB) limit.",
      }));
      e.target.value = "";
      return;
    }

    setReadingFile(true);
    setFormErrors((prev) => {
      const next = { ...prev };
      delete next.file_data;
      return next;
    });

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setFormState((prev) => ({
        ...prev,
        file_name: file.name,
        file_data: result,
      }));
      setReadingFile(false);
    };
    reader.onerror = () => {
      setFormErrors((prev) => ({ ...prev, file_data: "Failed to read selected file." }));
      setReadingFile(false);
    };
    reader.readAsDataURL(file);
  };

  const validateLinkForm = (): boolean => {
    const errs: Record<string, string> = {};

    if (!formState.link_name.trim()) errs.link_name = "Link Name is required.";
    if (!formState.link_desc.trim()) errs.link_desc = "Link Description is required.";
    if (formState.link_enabled !== "0" && formState.link_enabled !== "1") {
      errs.link_enabled = "Please select Link Enabled status.";
    }
    if (!formState.link_icon) errs.link_icon = "Please select a Link Icon.";

    if (formState.enable_date && !formState.stop_date) {
      errs.stop_date = "Stop Date is required when Start Date is provided.";
    } else if (formState.enable_date && formState.stop_date) {
      const start = new Date(formState.enable_date);
      const stop = new Date(formState.stop_date);
      if (!isNaN(start.getTime()) && !isNaN(stop.getTime()) && stop <= start) {
        errs.stop_date = "Stop Date must be later than Start Date.";
      }
    }

    if (modalMode === "add") {
      if (formState.link_type === "url" && !formState.manual_link.trim()) {
        errs.manual_link = "Link URL is required.";
      }
      if (formState.link_type === "file" && !formState.file_data) {
        errs.file_data = "Please upload a document (jpg, png, jpeg, or pdf).";
      }
    } else {
      if (formState.link_type === "url" && !formState.manual_link.trim()) {
        errs.manual_link = "Link URL is required.";
      }
      if (
        formState.link_type === "file" &&
        !formState.file_data &&
        !formState.existing_is_file
      ) {
        errs.file_data = "Please upload a document (jpg, png, jpeg, or pdf).";
      }
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recId) {
      toast.error("Invalid recruitment ID.");
      return;
    }
    if (!validateLinkForm()) return;

    setSubmittingLink(true);
    try {
      const payload = {
        rec_id: recId,
        sl: formState.sl,
        link_name: formState.link_name.trim(),
        link_desc: formState.link_desc.trim(),
        link_enabled: Number(formState.link_enabled),
        enable_date: formState.enable_date || null,
        stop_date: formState.stop_date || null,
        link_icon: formState.link_icon,
        link_type: formState.link_type,
        manual_link: formState.link_type === "url" ? formState.manual_link.trim() : null,
        file_name: formState.link_type === "file" && formState.file_data ? formState.file_name : null,
        file_data: formState.link_type === "file" && formState.file_data ? formState.file_data : null,
      };

      if (modalMode === "add") {
        await createDashboardLinkApi(payload);
        toast.success("Dashboard link added successfully.");
      } else if (formState.sl !== undefined) {
        await updateDashboardLinkApi(formState.sl, payload);
        toast.success("Dashboard link updated successfully.");
      }

      setLinkModalOpen(false);
      await fetchDashboardLinks();
    } catch (err: any) {
      const fieldErrors = err?.response?.data?.fieldErrors;
      if (fieldErrors && typeof fieldErrors === "object") {
        setFormErrors(fieldErrors);
      }
      toast.error(err?.response?.data?.message || err?.message || "Failed to save dashboard link.");
    } finally {
      setSubmittingLink(false);
    }
  };

  const handleDeleteLink = (item: DashboardLinkItem) => {
    confirmAction(
      `Are you sure you want to delete "${item.link_name}"?`,
      async () => {
        try {
          await deleteDashboardLinkApi(item.sl, recId);
          toast.success("Dashboard link deleted successfully.");
          await fetchDashboardLinks();
        } catch (err: any) {
          toast.error(err?.response?.data?.message || "Failed to delete dashboard link.");
        }
      }
    );
  };

  const handleViewFile = async (filepath: string, name?: string) => {
    if (!filepath) return;
    setFileModalOpen(true);
    setLoadingFilePreview(true);
    setFilePreviewName(name || filepath.split("/").pop() || "Document");
    try {
      const blob = await getDashboardLinkFileBlobApi(filepath);
      if (filePreviewUrl) {
        URL.revokeObjectURL(filePreviewUrl);
      }
      const objectUrl = URL.createObjectURL(blob);
      setFilePreviewUrl(objectUrl);
      setFilePreviewType(blob.type || (filepath.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg"));
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load uploaded document.");
      setFileModalOpen(false);
    } finally {
      setLoadingFilePreview(false);
    }
  };

  const openPublishModal = (action: "publish" | "unpublish") => {
    setPublishAction(action);
    setPublishModalOpen(true);
  };

  const handleConfirmPublishToggle = async () => {
    if (!recId) return;
    setProcessingPublish(true);
    try {
      if (publishAction === "publish") {
        await publishRecruitmentApi(recId);
        toast.success("Recruitment published successfully!");
      } else {
        await unpublishRecruitmentApi(recId);
        toast.success("Recruitment unpublished successfully.");
      }
      setPublishModalOpen(false);
      await fetchDashboardLinks();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || `Failed to ${publishAction} recruitment.`
      );
    } finally {
      setProcessingPublish(false);
    }
  };

  const openApplicationPreview = () => {
    if (!recId) return;
    setPreviewModalOpen(true);
  };

  const minDateTime = getTodayMinDateTime();

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 mb-6">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
              <Megaphone className="w-6 h-6 text-primary" />
              Step 10: Publish Statement &amp; Applicant Dashboard
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                isPublished
                  ? "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-800"
                  : "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800"
              }`}
            >
              {isPublished ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Published (Ongoing)
                </>
              ) : (
                <>
                  <XCircle className="w-3.5 h-3.5" /> Not Published (Draft)
                </>
              )}
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage applicant dashboard links, preview the application form, and publish or un-publish recruitment{" "}
            {recruitment?.rid ? <strong>{recruitment.rid}</strong> : null}.
          </p>
        </div>

        <Button
          type="button"
          onClick={openAddModal}
          disabled={loading || !recId}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add New Link
        </Button>
      </div>

      {/* Public URL Info Banner */}
      {recruitment && (
        <div className="p-4 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-blue-800 dark:text-blue-300 mb-6">
          <div className="flex items-start gap-3 min-w-0">
            <Globe className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
            <div className="min-w-0">
              <p className="font-semibold text-xs uppercase tracking-wider text-blue-700 dark:text-blue-300">
                Public Recruitment URL
              </p>
              <div className="flex items-center gap-2 mt-0.5 min-w-0">
                <a
                  href={recruitmentDisplayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs sm:text-sm text-blue-700 dark:text-blue-200 hover:underline truncate"
                >
                  {recruitmentDisplayUrl}
                </a>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-75" />
              </div>
              {(recruitment.start_date || recruitment.end_date) && (
                <p className="text-xs text-blue-600/90 dark:text-blue-300/80 mt-1">
                  Application Window: <strong>{formatDateTimeDisplay(recruitment.start_date)}</strong> to{" "}
                  <strong>{formatDateTimeDisplay(recruitment.end_date)}</strong>
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-slate-700 transition shrink-0"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedUrl ? "Copied" : "Copy URL"}
          </button>
        </div>
      )}

      {/* Main Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Loading applicant dashboard links...
          </p>
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      ) : (
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full table-fixed text-xs text-left">
            <thead className="bg-sky-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] uppercase tracking-wide border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="w-[7%] px-2 py-2.5 font-bold text-center">Sl.</th>
                <th className="w-[23%] px-2 py-2.5 font-bold">Link Name</th>
                <th className="w-[23%] px-2 py-2.5 font-bold">Description</th>
                <th className="w-[9%] px-1.5 py-2.5 font-bold text-center">Enabled</th>
                <th className="w-[12%] px-2 py-2.5 font-bold">Start Date</th>
                <th className="w-[12%] px-2 py-2.5 font-bold">Stop Date</th>
                <th className="w-[14%] px-2 py-2.5 font-bold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
              {links.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-slate-500 dark:text-slate-400"
                  >
                    No dashboard links configured yet. Click{" "}
                    <strong>"Add New Link"</strong> to create one.
                  </td>
                </tr>
              ) : (
                links.map((item) => {
                  const start = formatDateTimeParts(item.enable_date);
                  const stop = formatDateTimeParts(item.stop_date);
                  return (
                    <tr
                      key={`${item.office_id}-${item.rec_id}-${item.sl}`}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="px-2 py-2.5 font-semibold text-slate-700 dark:text-slate-300 text-center">
                        {item.sl}
                      </td>
                      <td className="px-2 py-2.5 break-words">
                        <div className="flex items-start gap-1.5 font-medium text-slate-800 dark:text-slate-100 leading-snug">
                          <span className="mt-0.5">{renderLinkIcon(item.link_icon)}</span>
                          <span className="min-w-0 break-words">{item.link_name || "-"}</span>
                        </div>
                        {item.is_file ? (
                          <span className="inline-flex items-center gap-1 mt-0.5 text-[10px] text-indigo-600 dark:text-indigo-400">
                            <FileText className="w-3 h-3 shrink-0" /> Uploaded File
                          </span>
                        ) : item.link && isSafeHref(item.link) ? (
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={item.link}
                            className="inline-flex items-center gap-1 mt-0.5 text-[10px] text-blue-600 dark:text-blue-400 hover:underline max-w-full truncate"
                          >
                            <span className="truncate">{item.link}</span>
                            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                          </a>
                        ) : item.link ? (
                          <span
                            title={item.link}
                            className="block mt-0.5 text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate"
                          >
                            {item.link}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-2 py-2.5 text-slate-600 dark:text-slate-300 break-words leading-snug">
                        {item.link_desc || "-"}
                      </td>
                      <td className="px-1.5 py-2.5 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            item.link_enabled
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {item.link_enabled ? "Yes" : "No"}
                        </span>
                      </td>
                      <td className="px-2 py-2.5 text-[11px] text-slate-600 dark:text-slate-300 leading-tight">
                        <div>{start.date}</div>
                        {start.time && (
                          <div className="text-[10px] text-slate-400 dark:text-slate-500">
                            {start.time}
                          </div>
                        )}
                      </td>
                      <td className="px-2 py-2.5 text-[11px] text-slate-600 dark:text-slate-300 leading-tight">
                        <div>{stop.date}</div>
                        {stop.time && (
                          <div className="text-[10px] text-slate-400 dark:text-slate-500">
                            {stop.time}
                          </div>
                        )}
                      </td>
                      <td className="px-1.5 py-2.5">
                        <div className="flex flex-wrap items-center justify-center gap-1">
                          {item.is_file && item.link && (
                            <button
                              type="button"
                              onClick={() => handleViewFile(item.link, item.link_name)}
                              className="inline-flex items-center gap-1 p-1.5 text-[11px] font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-md dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800 transition-colors"
                              title="View uploaded file"
                              aria-label="View uploaded file"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex items-center gap-1 p-1.5 text-[11px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800 transition-colors"
                            title="Edit link"
                            aria-label="Edit link"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {item.sl > 5 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteLink(item)}
                              className="inline-flex items-center gap-1 p-1.5 text-[11px] font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-md dark:bg-red-900/30 dark:text-red-300 dark:border-red-800 transition-colors"
                              title="Delete link"
                              aria-label="Delete link"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Helpful note on default links */}
      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Info className="w-3.5 h-3.5 shrink-0" />
        <span>
          Default applicant dashboard links (display order 1–5) can be edited or toggled, while custom links (order &gt; 5) can also be deleted.
        </span>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={openApplicationPreview}
            disabled={loading || !recId}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <Eye className="w-4 h-4" />
            Preview Application Form
          </Button>

          <Button
            type="button"
            onClick={onFinish}
            className="inline-flex items-center gap-2 bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            All Recruitments
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            type="button"
            onClick={onBack}
            className="px-6 bg-slate-600 hover:bg-slate-700 text-white dark:bg-slate-700 dark:hover:bg-slate-600"
          >
            Back
          </Button>

          {!isPublished ? (
            <Button
              type="button"
              onClick={() => openPublishModal("publish")}
              disabled={loading || !recruitment}
              className="inline-flex items-center gap-2 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
            >
              <Send className="w-4 h-4" />
              Publish Recruitment
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => openPublishModal("unpublish")}
              disabled={loading || !recruitment}
              className="inline-flex items-center gap-2 px-6 bg-amber-600 hover:bg-amber-700 text-white font-semibold"
            >
              <Ban className="w-4 h-4" />
              Un-Publish Recruitment
            </Button>
          )}
        </div>
      </div>

      {/* ===================== Add / Edit Link Modal ===================== */}
      <Modal
        isOpen={linkModalOpen}
        onClose={() => !submittingLink && setLinkModalOpen(false)}
        title={
          <div className="flex items-center gap-2 text-base font-semibold text-slate-800 dark:text-slate-100">
            {modalMode === "add" ? (
              <Plus className="w-4 h-4 text-blue-600" />
            ) : (
              <Edit2 className="w-4 h-4 text-emerald-600" />
            )}
            <span>{modalMode === "add" ? "Add New Link" : `Edit Link (#${formState.sl})`}</span>
          </div>
        }
        size="xl"
      >
        <form onSubmit={handleSaveLink} className="space-y-3">
          <div className={`grid grid-cols-1 ${modalMode === "edit" ? "sm:grid-cols-4" : "sm:grid-cols-2"} gap-3`}>
            {modalMode === "edit" && (
              <div className="sm:col-span-1">
                <FormInput
                  label="Serial No"
                  name="sl"
                  value={String(formState.sl ?? "")}
                  onChange={() => {}}
                  readOnly
                  disabled
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2.5 py-2 text-sm text-slate-700 dark:text-slate-300 cursor-not-allowed"
                />
              </div>
            )}

            <div className={modalMode === "edit" ? "sm:col-span-3" : "sm:col-span-1"}>
              <FormInput
                label="Link Name"
                name="link_name"
                placeholder="Enter link name"
                value={formState.link_name}
                onChange={(e) => setFormState((prev) => ({ ...prev, link_name: e.target.value }))}
                error={formErrors.link_name}
                required
                className={`w-full rounded-lg border ${formErrors.link_name ? "border-red-500" : "border-slate-300 dark:border-slate-700"} bg-white dark:bg-slate-800 px-2.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition`}
              />
            </div>

            <div className={modalMode === "edit" ? "sm:col-span-4" : "sm:col-span-1"}>
              <FormInput
                label="Link Description"
                name="link_desc"
                placeholder="Enter link description"
                value={formState.link_desc}
                onChange={(e) => setFormState((prev) => ({ ...prev, link_desc: e.target.value }))}
                error={formErrors.link_desc}
                required
                className={`w-full rounded-lg border ${formErrors.link_desc ? "border-red-500" : "border-slate-300 dark:border-slate-700"} bg-white dark:bg-slate-800 px-2.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormSelect
              label="Link Enabled"
              name="link_enabled"
              value={formState.link_enabled}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, link_enabled: e.target.value }))
              }
              error={formErrors.link_enabled}
              required
            >
              <option value="">Click here to Select</option>
              <option value="0">Disabled</option>
              <option value="1">Enabled</option>
            </FormSelect>

            <FormSelect
              label="Link Icon"
              name="link_icon"
              value={formState.link_icon}
              onChange={(e) => setFormState((prev) => ({ ...prev, link_icon: e.target.value }))}
              error={formErrors.link_icon}
              required
            >
              <option value="">Click here to Select</option>
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </FormSelect>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormInputDate
              label="Start Date"
              name="enable_date"
              type="datetime-local"
              value={formState.enable_date}
              min={modalMode === "add" ? minDateTime : undefined}
              onChange={(e) => setFormState((prev) => ({ ...prev, enable_date: e.target.value }))}
              error={formErrors.enable_date}
              className={`w-full rounded-lg border ${formErrors.enable_date ? "border-red-500" : "border-slate-300 dark:border-slate-700"} bg-white dark:bg-slate-800 px-2.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition dark:[color-scheme:dark]`}
            />

            <FormInputDate
              label="End Date"
              name="stop_date"
              type="datetime-local"
              value={formState.stop_date}
              min={formState.enable_date || (modalMode === "add" ? minDateTime : undefined)}
              onChange={(e) => setFormState((prev) => ({ ...prev, stop_date: e.target.value }))}
              error={formErrors.stop_date}
              required={Boolean(formState.enable_date)}
              className={`w-full rounded-lg border ${formErrors.stop_date ? "border-red-500" : "border-slate-300 dark:border-slate-700"} bg-white dark:bg-slate-800 px-2.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition dark:[color-scheme:dark]`}
            />
          </div>

          {/* Link Type Radio Group */}
          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Link Type <span className="text-red-500">*</span>
            </span>
            <label className="flex items-center gap-1.5 cursor-pointer text-xs sm:text-sm text-slate-700 dark:text-slate-200 px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition">
              <input
                type="radio"
                name="link_type"
                value="url"
                checked={formState.link_type === "url"}
                onChange={() =>
                  setFormState((prev) => ({
                    ...prev,
                    link_type: "url",
                    file_name: "",
                    file_data: "",
                  }))
                }
                className="accent-blue-600"
              />
              <span>Manual URL Link</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer text-xs sm:text-sm text-slate-700 dark:text-slate-200 px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition">
              <input
                type="radio"
                name="link_type"
                value="file"
                checked={formState.link_type === "file"}
                onChange={() => setFormState((prev) => ({ ...prev, link_type: "file" }))}
                className="accent-blue-600"
              />
              <span>Upload Document</span>
            </label>
          </div>

          {formState.link_type === "url" ? (
            <FormInput
              label="Link URL"
              name="manual_link"
              placeholder="e.g., https://example.com"
              value={formState.manual_link}
              onChange={(e) => setFormState((prev) => ({ ...prev, manual_link: e.target.value }))}
              error={formErrors.manual_link}
              required
              className={`w-full rounded-lg border ${formErrors.manual_link ? "border-red-500" : "border-slate-300 dark:border-slate-700"} bg-white dark:bg-slate-800 px-2.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition`}
            />
          ) : (
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Upload Document (jpg | png | jpeg | pdf, max 5 MB)
                {!(modalMode === "edit" && formState.existing_is_file) && (
                  <span className="text-red-500 ml-1">*</span>
                )}
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dashed border-blue-400 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 text-xs sm:text-sm font-medium cursor-pointer hover:bg-blue-100/70 dark:hover:bg-blue-900/40 transition">
                  <Upload className="w-4 h-4" />
                  <span className="truncate max-w-[260px]">
                    {formState.file_name || "Choose file..."}
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {modalMode === "edit" && formState.existing_is_file && formState.existing_link && (
                  <button
                    type="button"
                    onClick={() => handleViewFile(formState.existing_link, formState.link_name)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Current File
                  </button>
                )}
              </div>
              {readingFile && (
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" /> Reading file...
                </p>
              )}
              {formErrors.file_data && (
                <div className="flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>{formErrors.file_data}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button
              type="button"
              onClick={() => setLinkModalOpen(false)}
              disabled={submittingLink}
              className="px-4 py-1.5 text-sm bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submittingLink || readingFile}
              className="px-4 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-2"
            >
              {submittingLink && <Loader2 className="w-4 h-4 animate-spin" />}
              {modalMode === "add" ? "Submit" : "Update"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ===================== File Viewer Modal ===================== */}
      <Modal
        isOpen={fileModalOpen}
        onClose={closeFileModal}
        title={`Display Document — ${filePreviewName}`}
        size="2xl"
      >
        {loadingFilePreview ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600 mr-2" />
            <span className="text-sm text-slate-600 dark:text-slate-300">Loading document...</span>
          </div>
        ) : filePreviewUrl ? (
          <div className="space-y-3">
            {filePreviewType.includes("pdf") ? (
              <iframe
                src={filePreviewUrl}
                title={filePreviewName}
                className="w-full h-[55vh] border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-100"
              />
            ) : (
              <div className="flex justify-center bg-slate-50 dark:bg-slate-800 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
                <img
                  src={filePreviewUrl}
                  alt={filePreviewName}
                  className="max-h-[55vh] max-w-full object-contain rounded"
                />
              </div>
            )}
            <div className="flex justify-end">
              <a
                href={filePreviewUrl}
                download={filePreviewName}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs sm:text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
              >
                <Download className="w-4 h-4" />
                Download File
              </a>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* ===================== Publish / Un-Publish Modal ===================== */}
      <Modal
        isOpen={publishModalOpen}
        onClose={() => !processingPublish && setPublishModalOpen(false)}
        title={
          publishAction === "publish" ? "Publish Recruitment" : "Un-Publish Recruitment"
        }
        size="md"
      >
        {recruitment && (
          <div className="space-y-3.5">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {publishAction === "publish"
                ? "Please review the details below before publishing this recruitment live for applicants."
                : "Are you sure you want to un-publish this recruitment? It will be reverted to draft status."}
            </p>

            <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
              <table className="w-full table-fixed text-xs">
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  <tr>
                    <td className="px-3 py-2 font-semibold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 w-32">
                      Recruitment ID
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-slate-900 dark:text-white break-words">
                      {recruitment.rid}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                      Recruitment URL
                    </td>
                    <td className="px-3 py-2">
                      <a
                        href={recruitmentDisplayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:underline font-mono text-[11px] inline-flex items-center gap-1 break-all"
                      >
                        {recruitmentDisplayUrl}
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-semibold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                      Date Window
                    </td>
                    <td className="px-3 py-2 text-slate-800 dark:text-slate-200">
                      {formatDateTimeDisplay(recruitment.start_date)} to{" "}
                      {formatDateTimeDisplay(recruitment.end_date)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <Button
                type="button"
                onClick={() => setPublishModalOpen(false)}
                disabled={processingPublish}
                className="px-4 py-1.5 text-sm bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white"
              >
                Close
              </Button>
              <Button
                type="button"
                onClick={handleConfirmPublishToggle}
                disabled={processingPublish}
                className={`px-4 py-1.5 text-sm inline-flex items-center gap-2 text-white font-semibold ${
                  publishAction === "publish"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-amber-600 hover:bg-amber-700"
                }`}
              >
                {processingPublish && <Loader2 className="w-4 h-4 animate-spin" />}
                {publishAction === "publish" ? "Publish" : "Un-Publish"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ===================== Preview Application Form Modal ===================== */}
      <Modal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        title={
          <div className="flex items-center gap-2 text-base font-semibold text-slate-800 dark:text-slate-100">
            <ExternalLink className="w-4 h-4 text-teal-600" />
            <span>Preview Application Form</span>
          </div>
        }
        size="4xl"
      >
        {previewModalOpen && recId > 0 && (
          <ApplicationFormPreview recId={recId} />
        )}
      </Modal>
    </div>
  );
};

export default Step10PublishStatement;
