import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  CalendarDays,
  Clock3,
  FileText,
  Filter,
  Loader2,
  RotateCcw,
} from "lucide-react";
import type {
  PublicRecruitmentFilters,
  PublicRecruitmentMeta,
  PublicRecruitmentQuery,
  Recruitment,
  RecruitmentStatus,
} from "../../types/recruitment";
import { getPublicRecruitmentFileUrl } from "../../api/recruitmentApi";

interface Props {
  recruitments: Recruitment[];
  meta: PublicRecruitmentMeta;
  filters: PublicRecruitmentFilters;
  query: PublicRecruitmentQuery;
  loading?: boolean;
  loadingMore?: boolean;
  onApplyFilters: (next: Partial<PublicRecruitmentQuery>) => void;
  onResetFilters: () => void;
  onLoadMore: () => void;
}

const STATUS_OPTIONS: RecruitmentStatus[] = [
  "Active",
  "Closing Soon",
  "Upcoming",
  "Closed",
];

const formatDate = (value: string | null): string => {
  if (!value) return "N/A";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "N/A";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusBadgeClass = (status: RecruitmentStatus): string => {
  switch (status) {
    case "Closing Soon":
      return "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300";
    case "Upcoming":
      return "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300";
    case "Closed":
      return "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    default:
      return "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300";
  }
};

const NoticeBoard = ({
  recruitments,
  meta,
  filters,
  query,
  loading = false,
  loadingMore = false,
  onApplyFilters,
  onResetFilters,
  onLoadMore,
}: Props) => {
  const [sortBy, setSortBy] = useState<NonNullable<PublicRecruitmentQuery["sortBy"]>>(
    query.sortBy || "latest"
  );
  const [department, setDepartment] = useState<string>(query.department || "all");
  const [state, setState] = useState<string>(query.state || "all");
  const [qualification, setQualification] = useState<string>(query.qualification || "all");
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(query.status || []);

  useEffect(() => {
    setSortBy(query.sortBy || "latest");
    setDepartment(query.department || "all");
    setState(query.state || "all");
    setQualification(query.qualification || "all");
    setSelectedStatuses(query.status || []);
  }, [query.sortBy, query.department, query.state, query.qualification, query.status]);

  const toggleStatus = (status: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  };

  const handleApply = () => {
    onApplyFilters({
      sortBy,
      department,
      state,
      qualification,
      status: selectedStatuses,
      page: 1,
    });
  };

  const handleReset = () => {
    setSortBy("latest");
    setDepartment("all");
    setState("all");
    setQualification("all");
    setSelectedStatuses([]);
    onResetFilters();
  };

  const hasMore = meta.currentPage < meta.totalPages;

  return (
    <section className="w-full px-4 pb-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid items-stretch gap-6 lg:grid-cols-4">
          {/* Filter Sidebar */}
          <aside className="lg:col-span-1">
            <div
              className="
                flex h-full flex-col rounded-2xl
                bg-white dark:bg-slate-900
                p-6 shadow-lg
                ring-1 ring-slate-200 dark:ring-slate-700
              "
            >
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Filter size={20} className="text-blue-900 dark:text-blue-400" />
                  <h2 className="text-xl font-bold text-blue-900 dark:text-blue-400">
                    Filters
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-900 dark:text-slate-400 dark:hover:text-blue-300"
                >
                  <RotateCcw size={13} />
                  Reset
                </button>
              </div>

              {/* Sort By */}
              <div className="mb-5">
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as NonNullable<PublicRecruitmentQuery["sortBy"]>)
                  }
                  className="
                    w-full rounded-xl border
                    border-slate-300 dark:border-slate-700
                    bg-slate-50 dark:bg-slate-800
                    px-4 py-3 text-sm
                    text-slate-900 dark:text-white
                    outline-none
                    focus:border-blue-700
                    focus:ring-4 focus:ring-blue-100
                    dark:focus:ring-blue-900/40
                  "
                >
                  <option value="latest">Latest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="lastDate">Last Date</option>
                  <option value="vacancies">Vacancies</option>
                </select>
              </div>

              {/* Department */}
              <div className="mb-5">
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Department
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="
                    w-full rounded-xl border
                    border-slate-300 dark:border-slate-700
                    bg-slate-50 dark:bg-slate-800
                    px-4 py-3 text-sm
                    text-slate-900 dark:text-white
                    outline-none
                    focus:border-blue-700
                    focus:ring-4 focus:ring-blue-100
                    dark:focus:ring-blue-900/40
                  "
                >
                  <option value="all">All Departments</option>
                  {filters.departments.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* State */}
              <div className="mb-5">
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  State
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="
                    w-full rounded-xl border
                    border-slate-300 dark:border-slate-700
                    bg-slate-50 dark:bg-slate-800
                    px-4 py-3 text-sm
                    text-slate-900 dark:text-white
                    outline-none
                    focus:border-blue-700
                    focus:ring-4 focus:ring-blue-100
                    dark:focus:ring-blue-900/40
                  "
                >
                  <option value="all">All States</option>
                  {filters.states.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Qualification */}
              <div className="mb-5">
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Qualification
                </label>
                <select
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="
                    w-full rounded-xl border
                    border-slate-300 dark:border-slate-700
                    bg-slate-50 dark:bg-slate-800
                    px-4 py-3 text-sm
                    text-slate-900 dark:text-white
                    outline-none
                    focus:border-blue-700
                    focus:ring-4 focus:ring-blue-100
                    dark:focus:ring-blue-900/40
                  "
                >
                  <option value="all">All Qualifications</option>
                  {filters.qualifications.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div className="mb-6">
                <label className="mb-3 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Status
                </label>
                <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  {STATUS_OPTIONS.map((item) => (
                    <label key={item} className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedStatuses.includes(item)}
                        onChange={() => toggleStatus(item)}
                        className="rounded accent-blue-900"
                      />
                      {item}
                    </label>
                  ))}
                </div>
              </div>

              <div className="mt-auto">
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={loading}
                  className="
                    w-full rounded-xl
                    bg-blue-900 dark:bg-blue-700
                    py-3 font-semibold text-white
                    transition
                    hover:bg-blue-800 dark:hover:bg-blue-600
                    disabled:opacity-60
                  "
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </aside>

          {/* Recruitment Section */}
          <div className="lg:col-span-3 flex h-full flex-col">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                Showing <strong className="text-slate-700 dark:text-slate-200">{recruitments.length}</strong>{" "}
                of <strong className="text-slate-700 dark:text-slate-200">{meta.totalItems}</strong>{" "}
                recruitment{meta.totalItems === 1 ? "" : "s"}
              </span>
              {loading && (
                <span className="inline-flex items-center gap-1.5 text-blue-900 dark:text-blue-400">
                  <Loader2 size={14} className="animate-spin" />
                  Updating...
                </span>
              )}
            </div>

            {recruitments.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-white dark:bg-slate-900 p-10 text-center shadow-lg ring-1 ring-slate-200 dark:ring-slate-700">
                <FileText size={36} className="mb-3 text-slate-400" />
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                  No recruitments found
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Try adjusting your search or filter criteria.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-4 rounded-xl bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className={`space-y-5 transition-opacity ${loading ? "opacity-60" : "opacity-100"}`}>
                {recruitments.map((job) => (
                  <div
                    key={job.id}
                    className="
                      rounded-2xl
                      bg-white dark:bg-slate-900
                      p-6 shadow-lg
                      ring-1 ring-slate-200 dark:ring-slate-700
                      transition-all duration-300
                      hover:-translate-y-1 hover:shadow-xl
                    "
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            {job.rid}
                          </span>
                          {job.recNumber && (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              Order No: <strong className="text-slate-700 dark:text-slate-200">{job.recNumber}</strong>
                            </span>
                          )}
                        </div>

                        <h2 className="text-xl font-bold text-blue-900 dark:text-blue-400 break-words">
                          {job.title}
                        </h2>

                        {job.postNames && (
                          <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                            Posts: {job.postNames}
                          </p>
                        )}

                        <div className="mt-2 flex items-center gap-2 text-slate-600 dark:text-slate-400">
                          <Building2 size={18} className="shrink-0" />
                          <span>{job.department}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <div className="flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950/40 px-3 py-2">
                          <Clock3 size={16} className="text-red-500" />
                          <span className="text-sm text-slate-500 dark:text-slate-400">
                            Last Date:
                          </span>
                          <span className="font-semibold text-red-600 dark:text-red-400">
                            {formatDate(job.lastDate)}
                          </span>
                        </div>

                        <span
                          className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusBadgeClass(
                            job.status
                          )}`}
                        >
                          {job.status}
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-5 lg:grid-cols-5">
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Location</p>
                        <p className="font-semibold text-slate-800 dark:text-white break-words">
                          {job.location}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <CalendarDays
                          size={18}
                          className="mt-1 shrink-0 text-blue-900 dark:text-blue-400"
                        />
                        <div>
                          <p className="text-sm text-slate-500 dark:text-slate-400">Posted On</p>
                          <p className="font-semibold text-slate-800 dark:text-white">
                            {formatDate(job.postedOn)}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Vacancies</p>
                        <p className="font-semibold text-slate-800 dark:text-white">
                          {job.vacancies}
                        </p>
                      </div>

                      <div className="flex items-end">
                        <Link
                          to={job.publicPath}
                          className="
                            w-full rounded-xl
                            bg-blue-900 dark:bg-blue-700
                            px-4 py-3 text-center
                            font-medium text-white
                            transition
                            hover:bg-blue-800
                            dark:hover:bg-blue-600
                          "
                        >
                          View Details
                        </Link>
                      </div>

                      <div className="flex items-end">
                        {job.adFilePath ? (
                          <a
                            href={getPublicRecruitmentFileUrl(job.rid, job.adFilePath)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="
                              w-full rounded-xl
                              border border-blue-900
                              dark:border-blue-400
                              px-4 py-3 text-center
                              font-medium
                              text-blue-900 dark:text-blue-300
                              transition
                              hover:bg-blue-50
                              dark:hover:bg-slate-800
                            "
                          >
                            Download PDF
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            title="No advertisement PDF uploaded for this recruitment"
                            className="
                              w-full rounded-xl
                              border border-slate-300
                              dark:border-slate-700
                              px-4 py-3 text-center
                              font-medium
                              text-slate-400 dark:text-slate-500
                              cursor-not-allowed
                            "
                          >
                            No PDF
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {hasMore && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={onLoadMore}
                  disabled={loadingMore}
                  className="
                    w-full rounded-2xl
                    border border-blue-900
                    dark:border-blue-400
                    bg-white dark:bg-slate-900
                    py-4
                    font-semibold
                    text-blue-900 dark:text-blue-300
                    transition
                    hover:bg-blue-50
                    dark:hover:bg-slate-800
                    disabled:opacity-60
                  "
                >
                  {loadingMore ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin" />
                      Loading more...
                    </span>
                  ) : (
                    "View More Recruitments →"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default NoticeBoard;
