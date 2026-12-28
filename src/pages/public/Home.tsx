import { useCallback, useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import GovernmentLinksSlider from "../../components/Footer/GovernmentLinksSlider";
import NoticeBoard from "../../components/Noticeboard/Noticeboard";
import Searchbox from "../../components/Search/Searchbox";
import type {
  PublicRecruitmentFilters,
  PublicRecruitmentMeta,
  PublicRecruitmentQuery,
  Recruitment,
} from "../../types/recruitment";
import { getPublicRecruitmentsApi } from "../../api/recruitmentApi";
import PageLoader from "../../components/Common/pageLoader";

const PAGE_SIZE = 6;

const INITIAL_META: PublicRecruitmentMeta = {
  totalItems: 0,
  itemCount: 0,
  itemsPerPage: PAGE_SIZE,
  totalPages: 1,
  currentPage: 1,
};

const INITIAL_FILTERS: PublicRecruitmentFilters = {
  departments: [],
  states: [],
  qualifications: [],
};

const INITIAL_QUERY: PublicRecruitmentQuery = {
  page: 1,
  limit: PAGE_SIZE,
  search: "",
  department: "all",
  state: "all",
  qualification: "all",
  status: [],
  sortBy: "latest",
};

const Home: React.FC = () => {
  const [initialLoading, setInitialLoading] = useState<boolean>(true);
  const [fetching, setFetching] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [recruitments, setRecruitments] = useState<Recruitment[]>([]);
  const [meta, setMeta] = useState<PublicRecruitmentMeta>(INITIAL_META);
  const [filters, setFilters] = useState<PublicRecruitmentFilters>(INITIAL_FILTERS);
  const [query, setQuery] = useState<PublicRecruitmentQuery>(INITIAL_QUERY);
  const [searchInput, setSearchInput] = useState<string>("");

  const fetchRecruitments = useCallback(
    async (params: PublicRecruitmentQuery, append = false) => {
      try {
        setError(null);
        if (append) {
          setLoadingMore(true);
        } else {
          setFetching(true);
        }
        const res = await getPublicRecruitmentsApi(params);
        if (res?.success) {
          setRecruitments((prev) => (append ? [...prev, ...(res.data || [])] : res.data || []));
          if (res.meta) setMeta(res.meta);
          if (res.filters) setFilters(res.filters);
        }
      } catch (err: any) {
        console.error("Failed to load public recruitments:", err);
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load recruitment notifications from the server."
        );
      } finally {
        setInitialLoading(false);
        setFetching(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchRecruitments(INITIAL_QUERY, false);
  }, [fetchRecruitments]);

  const handleSearch = () => {
    const next: PublicRecruitmentQuery = {
      ...query,
      search: searchInput,
      page: 1,
    };
    setQuery(next);
    fetchRecruitments(next, false);
  };

  const handleClearSearch = () => {
    const next: PublicRecruitmentQuery = {
      ...query,
      search: "",
      page: 1,
    };
    setQuery(next);
    fetchRecruitments(next, false);
  };

  const handleApplyFilters = (patch: Partial<PublicRecruitmentQuery>) => {
    const next: PublicRecruitmentQuery = {
      ...query,
      ...patch,
      page: 1,
    };
    setQuery(next);
    fetchRecruitments(next, false);
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setQuery(INITIAL_QUERY);
    fetchRecruitments(INITIAL_QUERY, false);
  };

  const handleLoadMore = () => {
    const nextPage = (meta.currentPage || 1) + 1;
    const next: PublicRecruitmentQuery = {
      ...query,
      page: nextPage,
    };
    setQuery(next);
    fetchRecruitments(next, true);
  };

  if (initialLoading) {
    return <PageLoader />;
  }

  return (
    <>
      <Searchbox
        value={searchInput}
        onChange={setSearchInput}
        onSearch={handleSearch}
        onClear={handleClearSearch}
        totalResults={meta.totalItems}
      />

      {error && (
        <div className="mx-auto max-w-7xl px-4 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            <span className="inline-flex items-center gap-2">
              <AlertCircle size={18} className="shrink-0" />
              {error}
            </span>
            <button
              type="button"
              onClick={() => fetchRecruitments(query, false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        </div>
      )}

      <NoticeBoard
        recruitments={recruitments}
        meta={meta}
        filters={filters}
        query={query}
        loading={fetching}
        loadingMore={loadingMore}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
        onLoadMore={handleLoadMore}
      />

      <GovernmentLinksSlider />
    </>
  );
};

export default Home;
