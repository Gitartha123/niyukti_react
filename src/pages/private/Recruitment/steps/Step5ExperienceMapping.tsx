import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Button from '../../../../components/Button/Button';
import {
  getPostExperienceApi,
  updatePostExperienceApi,
  finalizeStep5Api,
  type PostExperienceItem
} from '../../../../api/recruitmentApi';
import {
  Briefcase,
  Loader2,
  AlertCircle,
  Info,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { toast } from 'react-toastify';

interface Step5Props {
  step1Data?: any;
  initialData?: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

export interface PostExperienceRowState {
  post_code: number | string;
  post_name: string;
  total_vacancy?: string | number;
  experience: boolean;
  mandetory: boolean;
}

const Step5ExperienceMapping: React.FC<Step5Props> = ({ step1Data, initialData, onNext, onBack }) => {
  const [postRows, setPostRows] = useState<PostExperienceRowState[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Search, Filter, Sort, and Pagination states (10 rows per page)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'included' | 'mandatory'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'name_asc' | 'name_desc' | 'mandatory_first'>('default');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;

  // Extract posts and recId from step 1 data or initialData
  const posts = step1Data?.postDetails || [];
  const recId = step1Data?.rec_id || initialData?.rec_id || (new URLSearchParams(window.location.search)).get('recId');

  // Reset page to 1 when search, filter, or sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterStatus, sortBy]);

  // Load experience mappings for all posts on mount
  const loadExperienceData = useCallback(async () => {
    if (!recId) return;
    const numericRecId = Number(recId);
    if (isNaN(numericRecId) || numericRecId <= 0) return;

    setLoading(true);
    setError(null);
    try {
      const res = await getPostExperienceApi(numericRecId);
      const existingMap = new Map<number, PostExperienceItem>();
      if (res?.data && Array.isArray(res.data)) {
        res.data.forEach((item) => {
          existingMap.set(Number(item.post_code), item);
        });
      }

      // Merge with posts list from Step 1
      const initialRows: PostExperienceRowState[] = posts.map((p: any) => {
        const pCode = Number(p.post_code);
        const match = !isNaN(pCode) ? existingMap.get(pCode) : undefined;
        return {
          post_code: p.post_code !== undefined && p.post_code !== '' ? p.post_code : p.post_name,
          post_name: p.post_name || `Post ${p.post_code}`,
          total_vacancy: p.total_vacancy,
          experience: match ? Boolean(match.experience) : false,
          mandetory: match ? Boolean(match.mandetory) : false,
        };
      });

      setPostRows(initialRows);
    } catch (err: any) {
      console.error("Failed to load post experience mappings:", err);
      setError(err?.message || "Failed to load experience configuration.");
    } finally {
      setLoading(false);
    }
  }, [recId, posts]);

  useEffect(() => {
    loadExperienceData();
  }, [loadExperienceData]);

  // Toggle handlers for individual rows
  const handleToggleInclude = (postCode: number | string) => {
    setPostRows((prev) =>
      prev.map((row) => {
        if (row.post_code === postCode) {
          const nextExp = !row.experience;
          return {
            ...row,
            experience: nextExp,
            mandetory: nextExp ? row.mandetory : false,
          };
        }
        return row;
      })
    );
  };

  const handleToggleMandatory = (postCode: number | string) => {
    setPostRows((prev) =>
      prev.map((row) => {
        if (row.post_code === postCode && row.experience) {
          return {
            ...row,
            mandetory: !row.mandetory,
          };
        }
        return row;
      })
    );
  };

  // Filtered & sorted view array
  const filteredAndSorted = useMemo(() => {
    let list = [...postRows];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.post_name.toLowerCase().includes(q) ||
          String(p.post_code).toLowerCase().includes(q)
      );
    }

    if (filterStatus === 'included') {
      list = list.filter((p) => p.experience);
    } else if (filterStatus === 'mandatory') {
      list = list.filter((p) => p.experience && p.mandetory);
    }

    if (sortBy === 'name_asc') {
      list.sort((a, b) => a.post_name.localeCompare(b.post_name));
    } else if (sortBy === 'name_desc') {
      list.sort((a, b) => b.post_name.localeCompare(a.post_name));
    } else if (sortBy === 'mandatory_first') {
      list.sort((a, b) => (b.mandetory ? 1 : 0) - (a.mandetory ? 1 : 0));
    }

    return list;
  }, [postRows, searchQuery, filterStatus, sortBy]);

  const totalPages = Math.ceil(filteredAndSorted.length / pageSize) || 1;
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, currentPage]);

  // Handle Save & Proceed to Step 6
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recId) {
      toast.error('Recruitment ID missing. Please return to Step 1.');
      return;
    }

    const numericRecId = Number(recId);

    setSaving(true);
    try {
      const payloadPosts = postRows.map((row) => ({
        post_code: row.post_code,
        experience: row.experience,
        mandetory: row.mandetory,
      }));

      await updatePostExperienceApi({
        rec_id: numericRecId,
        posts: payloadPosts,
      });

      await finalizeStep5Api(numericRecId);
      toast.success('Experience mapping saved for all posts!');

      onNext({
        postRows,
        rec_id: numericRecId,
      });
    } catch (err: any) {
      console.error('Failed to save experience mapping:', err);
      toast.error(err?.message || 'Failed to save experience mapping.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step Header (matching Step 4 style) */}
        <div>
          <div className="border-b border-slate-200 dark:border-slate-700 pb-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Step 5: Experience Mapping
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Configure work experience requirement and mandatory settings for each post.
              </p>
            </div>
          </div>

          {/* Guidelines Banner (matching Step 4 style) */}
          <div className="p-4 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-xl flex items-start gap-3 text-sm text-blue-800 dark:text-blue-300 mb-6">
            <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="font-semibold mb-1">Configuration Guidelines:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-blue-700 dark:text-blue-300">
                <li>Toggle <strong>"Include in Form"</strong> for any post where candidates must provide work experience history.</li>
                <li>Toggle <strong>"Mandatory"</strong> if candidate application cannot be submitted without work experience.</li>
                <li>Use Search, Filter, and Sort controls below to easily manage experience requirements across all posts.</li>
              </ul>
            </div>
          </div>

          {/* Search, Filter, Sort Toolbar */}
          <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts by name or code..."
                className="w-full text-xs pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
              <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter:</span>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-blue-500"
                >
                  <option value="all">All Posts</option>
                  <option value="included">Included Only</option>
                  <option value="mandatory">Mandatory Only</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-blue-500"
                >
                  <option value="default">Default Order</option>
                  <option value="name_asc">Name (A - Z)</option>
                  <option value="name_desc">Name (Z - A)</option>
                  <option value="mandatory_first">Mandatory First</option>
                </select>
              </div>
            </div>
          </div>

          {/* Loading / Error State */}
          {loading ? (
            <div className="flex items-center justify-center py-16 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin mr-3" />
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading experience mapping...</span>
            </div>
          ) : error ? (
            <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          ) : paginatedItems.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {searchQuery || filterStatus !== 'all' ? "No posts match your search/filter criteria." : "No posts found in recruitment."}
              </p>
            </div>
          ) : (
            /* Posts Table List */
            <div className="space-y-3">
              {paginatedItems.map((item, index) => {
                const actualIndex = (currentPage - 1) * pageSize + index;

                return (
                  <div
                    key={String(item.post_code)}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-white dark:bg-slate-800 rounded-xl border transition-all duration-200 gap-3 ${
                      item.experience
                        ? 'border-slate-200 dark:border-slate-700 shadow-sm hover:border-slate-300 dark:hover:border-slate-600'
                        : 'border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/50 opacity-75'
                    }`}
                  >
                    {/* Left: Row Number, Post Name & Code */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-7 h-7 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-200/60 dark:border-blue-800/60">
                        {actualIndex + 1}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-slate-800 dark:text-white leading-snug break-words">
                            {item.post_name} {item.total_vacancy ? `(${item.total_vacancy} Vacancies)` : ''}
                          </h4>
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded shrink-0">
                            Post Code: {item.post_code}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Checkboxes for Include in Form & Mandatory */}
                    <div className="flex items-center gap-4 sm:gap-6 shrink-0 self-end sm:self-center">
                      {/* Include for this Post Toggle */}
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={item.experience}
                          onChange={() => handleToggleInclude(item.post_code)}
                          className="w-4 h-4 text-blue-600 rounded border-slate-300 dark:border-slate-600 focus:ring-blue-500 dark:bg-slate-700"
                        />
                        <span className={`text-xs font-medium ${item.experience ? 'text-slate-700 dark:text-slate-200 font-semibold' : 'text-slate-400 dark:text-slate-500'}`}>
                          Include in Form
                        </span>
                      </label>

                      {/* Mandatory Toggle */}
                      <label className={`flex items-center gap-2 select-none ${item.experience ? 'cursor-pointer' : 'cursor-not-allowed opacity-40'}`}>
                        <input
                          type="checkbox"
                          disabled={!item.experience}
                          checked={item.mandetory}
                          onChange={() => handleToggleMandatory(item.post_code)}
                          className="w-4 h-4 text-red-600 rounded border-slate-300 dark:border-slate-600 focus:ring-red-500 dark:bg-slate-700 disabled:opacity-40"
                        />
                        <span className={`text-xs font-medium ${item.mandetory ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
                          Mandatory
                        </span>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls (10 rows per page) */}
          {!loading && filteredAndSorted.length > 0 && (
            <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Showing <strong className="text-slate-700 dark:text-slate-200">{(currentPage - 1) * pageSize + 1}</strong> to{' '}
                <strong className="text-slate-700 dark:text-slate-200">{Math.min(currentPage * pageSize, filteredAndSorted.length)}</strong> of{' '}
                <strong className="text-slate-700 dark:text-slate-200">{filteredAndSorted.length}</strong> posts
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Previous
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors ${
                        currentPage === page
                          ? 'bg-blue-600 text-white font-bold'
                          : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Submit Actions */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-4">
          <Button
            type="button"
            onClick={onBack}
            className="px-8 bg-slate-600 hover:bg-slate-700 text-white dark:bg-slate-700 dark:hover:bg-slate-600"
            disabled={saving}
          >
            Back
          </Button>
          <Button
            type="submit"
            className="px-8 bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 disabled:opacity-50"
            disabled={saving || loading || postRows.length === 0}
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save & Proceed to Step 6'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Step5ExperienceMapping;
