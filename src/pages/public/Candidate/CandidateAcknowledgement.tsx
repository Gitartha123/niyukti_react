import React, { useEffect, useState } from "react";
import { Loader2, AlertCircle, Printer, CheckCircle2, ArrowLeft } from "lucide-react";
import { getCandidateAcknowledgementApi } from "../../../api/candidateApi";

interface Props {
  rid: string;
  token: string;
  onBackHome: () => void;
}

const formatDate = (v?: any) => {
  if (!v) return "-";
  const d = new Date(v);
  return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString("en-GB");
};

const CandidateAcknowledgement: React.FC<Props> = ({ rid, token, onBackHome }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getCandidateAcknowledgementApi(rid, token);
        if (active && res?.success) setData(res.data);
      } catch (err: any) {
        if (active) setError(err?.response?.data?.message || "Could not load acknowledgement slip.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [rid, token]);

  if (loading) {
    return (
      <div className="py-12 flex items-center justify-center text-sm text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-teal-600" />
        Generating acknowledgement slip...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{error || "Acknowledgement unavailable."}</span>
      </div>
    );
  }

  const cand = data.cand_info || {};
  const presentAddr = [cand.pr_locality, cand.pr_vill, cand.pr_po, cand.pr_ps, cand.pr_dist, cand.pr_state, cand.pr_pin]
    .filter(Boolean)
    .join(", ");
  const permAddr = [cand.pe_locality, cand.pe_vill, cand.pe_po, cand.pe_ps, cand.pe_dist, cand.pe_state, cand.pe_pin]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Recruitment
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#0c0662] hover:bg-[#1a1385] text-white text-xs font-semibold"
        >
          <Printer className="w-3.5 h-3.5" />
          Print Acknowledgement
        </button>
      </div>

      <div className="bg-white text-slate-900 border-2 border-slate-300 rounded-xl p-5 sm:p-6 shadow-sm space-y-4 text-xs">
        <div className="text-center border-b-2 border-[#0c0662] pb-3">
          <h2 className="text-lg font-bold uppercase text-[#0c0662]">
            {data.office_name || "Recruitment Authority"}
          </h2>
          {data.office_address && <p className="text-[11px] text-slate-500">{data.office_address}</p>}
          <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold uppercase tracking-wide text-[11px]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Application Acknowledgement Receipt
          </div>
          <div className="flex justify-between text-[11px] text-slate-600 mt-2 pt-2 border-t border-dashed border-slate-300">
            <span>Order No: <strong>{data.recruitment?.rec_number || "-"}</strong></span>
            <span>Recruitment ID: <strong>{data.recruitment?.rid || rid}</strong></span>
          </div>
        </div>

        {/* Summary & Photo */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
          <div className="sm:col-span-9 border border-slate-300 rounded overflow-hidden">
            <table className="w-full text-xs">
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="px-3 py-1.5 bg-slate-50 font-semibold w-40">Registration No.</td>
                  <td className="px-3 py-1.5 font-mono font-bold text-[#0c0662] text-sm">{data.reg_no}</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 bg-slate-50 font-semibold">Post Applied For</td>
                  <td className="px-3 py-1.5 font-semibold">{data.post?.post_name || "-"}</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 bg-slate-50 font-semibold">Candidate Name</td>
                  <td className="px-3 py-1.5 font-semibold">{cand.name || "-"}</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 bg-slate-50 font-semibold">Father's / Mother's Name</td>
                  <td className="px-3 py-1.5">{cand.fathers_name || "-"} / {cand.mothers_name || "-"}</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 bg-slate-50 font-semibold">Date of Birth / Gender</td>
                  <td className="px-3 py-1.5">{formatDate(cand.dob)} / {cand.gender || "-"}</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 bg-slate-50 font-semibold">Category</td>
                  <td className="px-3 py-1.5 font-semibold">{cand.community || "-"}</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 bg-slate-50 font-semibold">Mobile / Email</td>
                  <td className="px-3 py-1.5">{cand.mobile || "-"} / {cand.email || "-"}</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 bg-slate-50 font-semibold">Present Address</td>
                  <td className="px-3 py-1.5">{presentAddr || "-"}</td>
                </tr>
                <tr>
                  <td className="px-3 py-1.5 bg-slate-50 font-semibold">Permanent Address</td>
                  <td className="px-3 py-1.5">{permAddr || "-"}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="sm:col-span-3 flex flex-col items-center gap-2">
            <div className="w-28 h-36 border border-slate-400 rounded flex items-center justify-center overflow-hidden bg-slate-50">
              {data.photo_data_url ? (
                <img src={data.photo_data_url} alt="Candidate Photo" className="w-full h-full object-cover" />
              ) : (
                <span className="text-[10px] text-slate-400 text-center px-1">Photo</span>
              )}
            </div>
            <div className="w-28 h-12 border border-slate-400 rounded flex items-center justify-center overflow-hidden bg-slate-50">
              {data.signature_data_url ? (
                <img src={data.signature_data_url} alt="Signature" className="w-full h-full object-contain" />
              ) : (
                <span className="text-[10px] text-slate-400">Signature</span>
              )}
            </div>
          </div>
        </div>

        {/* Qualifications */}
        {data.qualifications?.length > 0 && (
          <div>
            <h3 className="font-bold uppercase text-[11px] mb-1">Educational Qualifications</h3>
            <table className="w-full border border-slate-300 text-xs">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-2 py-1 border border-slate-300 text-left">Course</th>
                  <th className="px-2 py-1 border border-slate-300 text-left">Board / Institution</th>
                  <th className="px-2 py-1 border border-slate-300 text-center">Year</th>
                  <th className="px-2 py-1 border border-slate-300 text-center">% / Duration</th>
                </tr>
              </thead>
              <tbody>
                {data.qualifications.map((q: any) => (
                  <tr key={q.sl_no}>
                    <td className="px-2 py-1 border border-slate-300">{q.q_displayname || q.course_name}</td>
                    <td className="px-2 py-1 border border-slate-300">
                      {q.course_name === "diploma" ? q.institution_name : q.board}
                    </td>
                    <td className="px-2 py-1 border border-slate-300 text-center">{q.yr_passing}</td>
                    <td className="px-2 py-1 border border-slate-300 text-center">
                      {q.course_name === "diploma" ? `${q.duration} months` : `${q.percent}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Experience */}
        {data.experiences?.length > 0 && (
          <div>
            <h3 className="font-bold uppercase text-[11px] mb-1">Work Experience</h3>
            <table className="w-full border border-slate-300 text-xs">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-2 py-1 border border-slate-300 text-left">Office</th>
                  <th className="px-2 py-1 border border-slate-300 text-left">Post / Nature of Work</th>
                  <th className="px-2 py-1 border border-slate-300 text-center">Duration (Months)</th>
                </tr>
              </thead>
              <tbody>
                {data.experiences.map((e: any) => (
                  <tr key={e.sl_no}>
                    <td className="px-2 py-1 border border-slate-300">{e.institution}</td>
                    <td className="px-2 py-1 border border-slate-300">{e.nature_of_work}</td>
                    <td className="px-2 py-1 border border-slate-300 text-center">{e.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Fee & Status */}
        <div className="flex flex-wrap justify-between gap-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded text-[11px]">
          <span>
            Status: <strong className="text-emerald-800">{data.application_completed ? "Submitted" : "Draft"}</strong>
          </span>
          <span>
            Applicable Fee: <strong>₹{data.fee_amount ?? 0}</strong>
          </span>
          <span>
            Submitted On: <strong>{data.submitted_at ? formatDate(data.submitted_at) : "-"}</strong>
          </span>
        </div>

        <p className="text-[10px] text-slate-500 italic text-center pt-2 border-t border-slate-200">
          I hereby declare that all information provided in this application is true and complete to the best of my knowledge.
          This is a computer-generated acknowledgement receipt.
        </p>
      </div>
    </div>
  );
};

export default CandidateAcknowledgement;
