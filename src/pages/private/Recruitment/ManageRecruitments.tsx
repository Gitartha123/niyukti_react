import React, { useMemo } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Plus, Edit2, ArrowRightCircle, Globe, ExternalLink } from "lucide-react";
import Table from "../../../components/Table/Table";
import RecruitmentPageLayout from "../../../components/DashboardModules/Recruitment/RecruitmentPageLayout";
import Button from "../../../components/Button/Button";
import type { Column } from "../../../types/Table";
import { useServerTable } from "../../../hooks/useServerTable";
import { getOfficeRecruitmentsApi, type OfficeRecruitmentItem } from "../../../api/recruitmentApi";

const ManageRecruitments: React.FC = () => {
  const navigate = useNavigate();
  const { tableProps, apiParams, setPage } = useServerTable(10, 'rec_id', 'desc');

  const { data: queryResult, isLoading, isError } = useQuery({
    queryKey: ['office-recruitments', apiParams],
    queryFn: () => getOfficeRecruitmentsApi(apiParams),
    placeholderData: keepPreviousData,
  });

  const data = queryResult?.data || [];
  const meta = queryResult?.meta || null;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  const columns: Column<OfficeRecruitmentItem>[] = useMemo(() => [
    {
      header: "Recruitment Number",
      accessorKey: "rec_number",
      sortable: true,
      cell: (item) => (
        <span className="font-semibold text-gray-900 dark:text-gray-100">
          {item.rec_number}
        </span>
      )
    },
    {
      header: "Recruitment Date",
      accessorKey: "rec_date",
      sortable: true,
      cell: (item) => (
        <span className="text-gray-600 dark:text-gray-300">
          {formatDate(item.rec_date)}
        </span>
      )
    },
    {
      header: "Posts",
      accessorKey: "post_names",
      cell: (item) => (
        <div className="max-w-xs truncate text-gray-700 dark:text-gray-300" title={item.post_names || "No posts added"}>
          {item.post_names || <span className="italic text-gray-400">No posts added</span>}
        </div>
      )
    },
    {
      header: "URL",
      accessorKey: "url",
      cell: (item) => {
        const displayUrl = (item.url || item.public_url_generated || item.public_url_userdefined || "").trim();
        if (!displayUrl) {
          return <span className="text-xs italic text-gray-400">-</span>;
        }
        const href = /^https?:\/\//i.test(displayUrl)
          ? displayUrl
          : `${window.location.origin}${displayUrl.startsWith("/") ? "" : "/"}${displayUrl}`;
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 font-mono hover:underline max-w-[200px]"
            title={href}
          >
            <Globe className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{displayUrl}</span>
            <ExternalLink className="w-3 h-3 flex-shrink-0 opacity-70" />
          </a>
        );
      }
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: (item) => {
        const isOngoing = item.published === 1;
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              isOngoing
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
            }`}
          >
            {isOngoing ? "Ongoing" : "Application Not Complete"}
          </span>
        );
      }
    },
    {
      header: "Action",
      cell: (item) => {
        const isOngoing = item.published === 1;
        return (
          <div className="flex items-center justify-center">
            {isOngoing ? (
              <button
                onClick={() => navigate(`/recruitments/create?recId=${item.rec_id}&step=1`)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800 transition-colors shadow-sm"
                title="Edit recruitment"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  const resumeStep = item.current_step || 2;
                  navigate(`/recruitments/create?recId=${item.rec_id}&step=${resumeStep}`);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-md dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700 transition-colors shadow-sm"
                title="Proceed to complete recruitment draft"
              >
                <ArrowRightCircle className="w-3.5 h-3.5" />
                <span>Proceed to Complete</span>
              </button>
            )}
          </div>
        );
      },
    },
  ], [navigate]);

  return (
    <RecruitmentPageLayout
      title="All Recruitments"
      subtitle="Manage recruitment drives, track draft status, and proceed to complete configurations."
      isLoading={isLoading}
    >
      {isError ? (
        <div className="p-4 text-center text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
          Failed to load recruitments data. Please try again.
        </div>
      ) : (
        <Table
          columns={columns}
          data={data}
          title="Recruitments List"
          emptyMessage="No recruitments found for your office."
          {...tableProps}
          pagination={meta ? {
            currentPage: meta.currentPage,
            totalPages: meta.totalPages,
            totalItems: meta.totalItems,
            itemsPerPage: meta.itemsPerPage,
            onPageChange: (newPage) => setPage(newPage)
          } : undefined}
          actionButton={
            <Button
              className="flex items-center gap-2"
              onClick={() => navigate('/recruitments/new')}
            >
              <Plus className="w-4 h-4" />
              <span>New Recruitment</span>
            </Button>
          }
        />
      )}
    </RecruitmentPageLayout>
  );
};

export default ManageRecruitments;
