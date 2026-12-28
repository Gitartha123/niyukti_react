import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Megaphone,
  Laptop,
  Download,
  FileEdit,
  Printer,
  CalendarClock,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Building2,
  Briefcase,
  CheckCircle2,
  Clock,
  ExternalLink,
} from "lucide-react";
import {
  getPublicRecruitmentApi,
  getPublicRecruitmentFileUrl,
  type PublicRecruitmentData,
  type PublicRecruitmentLink,
} from "../../api/recruitmentApi";

const renderCardIcon = (iconClass: string) => {
  if (iconClass.includes("laptop")) return <Laptop className="w-5 h-5" />;
  if (iconClass.includes("download")) return <Download className="w-5 h-5" />;
  if (iconClass.includes("edit")) return <FileEdit className="w-5 h-5" />;
  if (iconClass.includes("print")) return <Printer className="w-5 h-5" />;
  return <Megaphone className="w-5 h-5" />;
};

const formatDateTime = (value?: string | null): string => {
  if (!value) return "-";
  const d = new Date(value);
  if (isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const PublicRecruitmentPage: React.FC = () => {
  const { rid, slug } = useParams<{ rid?: string; slug?: string }>();
  const navigate = useNavigate();
  const identifier = rid || slug || "";

  const [data, setData] = useState<PublicRecruitmentData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!identifier) {
        setError("Invalid recruitment URL.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await getPublicRecruitmentApi(identifier);
        if (active && res?.success && res.data) {
          setData(res.data);
        }
      } catch (err: any) {
        if (active) {
          setError(
            err?.response?.data?.message ||
              "Recruitment not found or no longer available."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [identifier]);

  const handleLinkClick = (item: PublicRecruitmentLink) => {
    if (!data) return;
    if (item.is_file && item.link) {
      const fileUrl = getPublicRecruitmentFileUrl(data.recruitment.rid, item.link);
      window.open(fileUrl, "_blank", "noopener,noreferrer");
      return;
    }
    if (/^https?:\/\//i.test(item.link)) {
      window.open(item.link, "_blank", "noopener,noreferrer");
      return;
    }

    const baseSlug = slug && rid ? `/${slug}/${data.recruitment.rid}` : `/recruitment/${data.recruitment.rid}`;
    const normalized = item.link.trim().toLowerCase().replace(/^\/+/, "");

    if (normalized.includes("cand_info/post_select") || normalized.includes("home/new_registration") || item.sl === 2) {
      navigate(`${baseSlug}/apply`);
      return;
    }
    if (normalized.includes("home/complete_registration") || item.sl === 3) {
      navigate(`${baseSlug}/resume`);
      return;
    }
    if (normalized.includes("home/print_application") || item.sl === 4) {
      navigate(`${baseSlug}/print`);
      return;
    }
    if (normalized.includes("home/check_admit") || item.sl === 5) {
      navigate(`${baseSlug}/admit`);
      return;
    }

    toast.info(`"${item.link_name}" link target (${item.link}) is not configured yet.`);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8">
        <Loader2 className="w-9 h-9 text-[#0c0662] dark:text-indigo-400 animate-spin mb-3" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          Loading recruitment portal...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-800 p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-slate-800 dark:text-white mb-2">
            Recruitment Not Found
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            {error || "We could not find a recruitment matching this URL."}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0c0662] text-white text-sm font-medium hover:bg-[#19127a] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const { recruitment, posts, links, is_published } = data;

  return (
    <div className="bg-slate-50 dark:bg-slate-950 h-full py-3 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-3">
        {/* Compact Header Banner */}
        <div className="bg-gradient-to-r from-[#020024] via-[#0c0662] to-[#090979] text-white rounded-xl px-4 py-3 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium bg-white/15 px-2.5 py-0.5 rounded-full">
                  <Building2 className="w-3 h-3" />
                  {data.office_name || "Recruitment Portal"}
                </span>
                <h1 className="text-base sm:text-lg font-bold leading-snug truncate">
                  {data.header_text || data.office_name || `Recruitment ${recruitment.rid}`}
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-blue-100/90">
                {recruitment.rec_details && (
                  <span className="truncate max-w-md">{recruitment.rec_details}</span>
                )}
                <span>
                  Order No: <strong className="text-white">{recruitment.rec_number}</strong>
                </span>
                <span>
                  ID: <strong className="font-mono text-white">{recruitment.rid}</strong>
                </span>
                {(recruitment.start_date || recruitment.end_date) && (
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="w-3 h-3" />
                    {formatDateTime(recruitment.start_date)} – {formatDateTime(recruitment.end_date)}
                  </span>
                )}
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 self-start lg:self-center ${
                is_published
                  ? "bg-emerald-500/20 text-emerald-100 border border-emerald-400/40"
                  : "bg-amber-500/20 text-amber-100 border border-amber-400/40"
              }`}
            >
              {is_published ? (
                <>
                  <CheckCircle2 className="w-3 h-3" /> Active / Published
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3" /> Not Published Yet
                </>
              )}
            </span>
          </div>
        </div>

        {/* Main Content Grid: Quick Links + Posts Side-by-Side */}
        <div className={`grid grid-cols-1 ${posts.length > 0 ? "lg:grid-cols-12" : ""} gap-3 items-start`}>
          {/* Quick Links Section (mirrors CodeIgniter home_view.php) */}
          <section className={posts.length > 0 ? "lg:col-span-8" : ""}>
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wide">
                Quick Links
              </h2>
              <div className="w-10 h-0.5 bg-[#ff7642] rounded-full" />
            </div>

            {!is_published ? (
              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-center">
                <Clock className="w-7 h-7 text-amber-500 mx-auto mb-1.5" />
                <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                  This recruitment has not been published yet
                </h3>
                <p className="text-xs text-amber-700/90 dark:text-amber-300/80 mt-0.5">
                  Quick links and online application options will appear here once published.
                </p>
              </div>
            ) : links.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                No active quick links are currently available for this recruitment.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {links.map((item) => (
                  <button
                    key={item.sl}
                    type="button"
                    onClick={() => handleLinkClick(item)}
                    className="group flex flex-col items-center text-center p-4 rounded-lg bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 border-b-[4px] border-b-[#0c0662] hover:bg-[#0c0662] hover:text-white transition-all duration-200 cursor-pointer"
                  >
                    <div className="w-11 h-11 rounded-full bg-[#ff7642] text-white flex items-center justify-center mb-2.5 group-hover:bg-white group-hover:text-[#0c0662] transition-colors shrink-0">
                      {renderCardIcon(item.link_icon)}
                    </div>
                    <h3 className="text-sm font-semibold text-[#1f194c] dark:text-white group-hover:text-white mb-1 flex items-center justify-center gap-1 leading-snug">
                      <span>{item.link_name}</span>
                      {(item.is_file || /^https?:\/\//i.test(item.link)) && (
                        <ExternalLink className="w-3 h-3 opacity-70 shrink-0" />
                      )}
                    </h3>
                    <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400 group-hover:text-blue-100">
                      {item.link_desc}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Available Posts Summary */}
          {posts.length > 0 && (
            <section className="lg:col-span-4">
              <div className="flex items-center gap-2 mb-2">
                <Briefcase className="w-3.5 h-3.5 text-[#0c0662] dark:text-indigo-400" />
                <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wide">
                  Posts ({posts.length})
                </h2>
                <div className="w-10 h-0.5 bg-[#ff7642] rounded-full" />
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <table className="w-full table-fixed text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="w-[46%] px-3 py-2">Post Name</th>
                      <th className="w-[18%] px-2 py-2 text-center">Vac.</th>
                      <th className="w-[36%] px-2 py-2">Pay Band</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {posts.map((post) => (
                      <tr key={post.post_code}>
                        <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-100 break-words">
                          {post.post_name}
                        </td>
                        <td className="px-2 py-2 text-center text-slate-700 dark:text-slate-300">
                          {post.total_vacancy}
                        </td>
                        <td className="px-2 py-2 text-slate-700 dark:text-slate-300 break-words">
                          {post.pay_band}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicRecruitmentPage;
