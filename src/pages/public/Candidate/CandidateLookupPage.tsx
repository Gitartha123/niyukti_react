import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowLeft, Loader2, Search, AlertCircle, Printer } from "lucide-react";
import {
  lookupCandidateApi,
  saveCandidateToken,
  getCandidateAdmitCardApi,
} from "../../../api/candidateApi";
import CandidateAcknowledgement from "./CandidateAcknowledgement";

interface Props {
  mode: "resume" | "print" | "admit";
}

const MODE_COPY = {
  resume: {
    title: "Finish Your Incomplete Application",
    subtitle: "Enter your Registration No., Date of Birth, and Mobile Number to resume.",
    btn: "Resume Application",
  },
  print: {
    title: "Re-Print Your Application",
    subtitle: "Enter your Registration No., Date of Birth, and Mobile Number to view & print your receipt.",
    btn: "View Acknowledgement",
  },
  admit: {
    title: "Download / Print Admit Card",
    subtitle: "Enter your Registration No., Date of Birth, and Mobile Number to check your admit card status.",
    btn: "Check Admit Card",
  },
};

const CandidateLookupPage: React.FC<Props> = ({ mode }) => {
  const { slug, rid } = useParams<{ slug?: string; rid?: string }>();
  const navigate = useNavigate();
  const identifier = rid || slug || "";
  const homePath = slug && rid ? `/${slug}/${rid}` : `/recruitment/${identifier}`;

  const [regNo, setRegNo] = useState("");
  const [dob, setDob] = useState("");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeToken, setActiveToken] = useState<string | null>(null);
  const [admitData, setAdmitData] = useState<any>(null);

  const copy = MODE_COPY[mode];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await lookupCandidateApi(identifier, {
        reg_no: regNo.trim(),
        dob,
        mobile: mobile.trim(),
        purpose: mode,
      });
      if (res?.success && res.data?.candidate_token) {
        const tok = res.data.candidate_token;
        saveCandidateToken(identifier, tok);
        if (mode === "resume") {
          navigate(`${homePath}/apply?resume=1`);
          return;
        }
        if (mode === "print") {
          setActiveToken(tok);
          return;
        }
        if (mode === "admit") {
          const admitRes = await getCandidateAdmitCardApi(identifier, tok);
          setAdmitData(admitRes?.data || { available: false, message: "Admit card not available." });
          setActiveToken(tok);
        }
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Information provided does not match our records.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (mode === "print" && activeToken) {
    return (
      <div className="bg-slate-50 dark:bg-slate-950 min-h-[75vh] py-6 px-4">
        <div className="max-w-5xl mx-auto">
          <CandidateAcknowledgement
            rid={identifier}
            token={activeToken}
            onBackHome={() => navigate(homePath)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-[70vh] py-10 px-4">
      <div className="max-w-lg mx-auto space-y-4">
        <button
          type="button"
          onClick={() => navigate(homePath)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Recruitment
        </button>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-md p-6 space-y-4">
          <div>
            <h1 className="text-xl font-bold text-[#0c0662] dark:text-white">{copy.title}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{copy.subtitle}</p>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === "admit" && admitData ? (
            <div className="space-y-4">
              {!admitData.available ? (
                <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-200">
                  {admitData.message || "Admit card is not available yet."}
                </div>
              ) : (
                <div className="border border-slate-300 rounded-lg p-4 space-y-2 text-xs bg-white text-slate-900">
                  <h2 className="font-bold text-center text-sm uppercase text-[#0c0662]">
                    {admitData.admit?.admit_header || "Admit Card"}
                  </h2>
                  <p><strong>Registration No.:</strong> {admitData.reg_no}</p>
                  <p><strong>Candidate Name:</strong> {admitData.candidate?.name}</p>
                  <p><strong>Father's Name:</strong> {admitData.candidate?.fathers_name}</p>
                  <p><strong>Exam Date:</strong> {admitData.admit?.exam_date || "-"}</p>
                  <p><strong>Exam Time:</strong> {admitData.admit?.exam_time || "-"}</p>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#0c0662] text-white text-xs font-semibold print:hidden"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print Admit Card
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setAdmitData(null);
                  setActiveToken(null);
                }}
                className="text-xs text-blue-600 hover:underline"
              >
                Check another registration number
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Registration Number <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  placeholder="6-digit Registration No."
                  maxLength={7}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Date of Birth <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:[color-scheme:dark]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit Mobile Number"
                  maxLength={10}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0c0662] hover:bg-[#19127a] text-white text-sm font-semibold disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                {copy.btn}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CandidateLookupPage;
