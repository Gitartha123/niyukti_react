import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Button from '../../../../components/Button/Button';
import FormSelect from '../../../../components/Forms/ForminputSelect';
import {
  getPostCategoryAgeApi,
  updatePostCategoryAgeApi,
  getConfiguredPostsStep6Api,
  finalizeStep6Api,
  type PostCategoryAgeItem
} from '../../../../api/recruitmentApi';
import {
  Users,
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

interface Step6Props {
  step1Data?: any;
  initialData?: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

const Step6AgeReservation: React.FC<Step6Props> = ({ step1Data, initialData, onNext, onBack }) => {
  const [selectedPost, setSelectedPost] = useState<string>(initialData?.selectedPost || '');
  const [categories, setCategories] = useState<PostCategoryAgeItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Map of configured post_codes for Step 6
  const [configuredPosts, setConfiguredPosts] = useState<Record<string, boolean>>(initialData?.configuredPosts || {});

  // Search, Filter, Sort, and Pagination states (10 rows per page)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'included' | 'exempted'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'name_asc' | 'max_age_desc'>('default');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;

  // Extract posts and recId from step 1 data or initialData
  const posts = step1Data?.postDetails || [];
  const recId = step1Data?.rec_id || initialData?.rec_id || (new URLSearchParams(window.location.search)).get('recId');

  // Set default selected post on mount
  useEffect(() => {
    if (initialData?.selectedPost) {
      setSelectedPost(initialData.selectedPost);
    } else if (posts.length > 0 && !selectedPost) {
      const defaultCode = posts[0].post_code !== undefined && posts[0].post_code !== '' 
        ? String(posts[0].post_code) 
        : posts[0].post_name;
      setSelectedPost(defaultCode);
    }
  }, [initialData, posts]);

  // Reset page to 1 when search, filter, sort, or selectedPost changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterStatus, sortBy, selectedPost]);

  // Memoized post select options with checkmarks
  const postOptions = useMemo(() => {
    return posts.map((post: any, index: number) => {
      const val = post.post_code !== undefined && post.post_code !== '' 
        ? String(post.post_code) 
        : (post.post_name || `post_${index}`);
      const isConfigured = Boolean(configuredPosts[val]);
      const postTitle = post.post_name
        ? `${post.post_name}${post.total_vacancy ? ` (${post.total_vacancy} Vacancies)` : ''}`
        : `Post ${index + 1}`;
      const label = isConfigured ? `${postTitle}  ✓` : postTitle;
      return { val, isConfigured, label, key: post.post_code || index };
    });
  }, [posts, configuredPosts]);

  // Load which posts have already been configured for Step 6 on mount
  useEffect(() => {
    if (!recId) return;
    const numericRecId = Number(recId);
    if (isNaN(numericRecId) || numericRecId <= 0) return;

    getConfiguredPostsStep6Api(numericRecId)
      .then((res) => {
        if (res?.configuredPostCodes?.length > 0) {
          const map: Record<string, boolean> = {};
          res.configuredPostCodes.forEach((code: number) => {
            map[String(code)] = true;
          });
          setConfiguredPosts(prev => ({ ...map, ...prev }));
        }
      })
      .catch((err) => {
        console.warn('Could not load Step 6 configured posts status:', err);
      });
  }, [recId]);

  // Fetch category age criteria for selected post
  const fetchCategoryAge = useCallback(async (pCodeStr: string) => {
    const pCode = Number(pCodeStr);
    if (isNaN(pCode) || pCode <= 0) return;

    setLoading(true);
    setError(null);
    try {
      const numericRecId = recId ? Number(recId) : undefined;
      const res = await getPostCategoryAgeApi(pCode, numericRecId);
      if (res && res.data) {
        setCategories(res.data);
      }
    } catch (err: any) {
      console.error("Failed to fetch post category age criteria:", err);
      setError(err?.message || "Failed to load category age criteria.");
    } finally {
      setLoading(false);
    }
  }, [recId]);

  useEffect(() => {
    if (selectedPost) {
      fetchCategoryAge(selectedPost);
    }
  }, [selectedPost, fetchCategoryAge]);

  // Category item field change handlers
  const handleCategoryChange = (categoryName: string, field: 'age_min' | 'age_max' | 'fee', value: number) => {
    setCategories((prev) =>
      prev.map((item) => {
        if (item.category === categoryName) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  const handleToggleEnabled = (categoryName: string) => {
    setCategories((prev) =>
      prev.map((item) => {
        if (item.category === categoryName) {
          return { ...item, enabled: !item.enabled };
        }
        return item;
      })
    );
  };

  // Filtered & sorted categories array
  const filteredAndSorted = useMemo(() => {
    let list = [...categories];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(item => item.category.toLowerCase().includes(q));
    }

    if (filterStatus === 'included') {
      list = list.filter(item => item.enabled);
    } else if (filterStatus === 'exempted') {
      list = list.filter(item => item.enabled && Number(item.fee) === 0);
    }

    if (sortBy === 'name_asc') {
      list.sort((a, b) => a.category.localeCompare(b.category));
    } else if (sortBy === 'max_age_desc') {
      list.sort((a, b) => b.age_max - a.age_max);
    }

    return list;
  }, [categories, searchQuery, filterStatus, sortBy]);

  const totalPages = Math.ceil(filteredAndSorted.length / pageSize) || 1;
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, currentPage]);

  // Handle Save & Proceed
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost) {
      toast.error('Please select a post to configure category age criteria.');
      return;
    }

    const pCode = Number(selectedPost);
    if (isNaN(pCode) || pCode <= 0) {
      toast.error('Invalid post code selected.');
      return;
    }

    setSaving(true);
    try {
      const numericRecId = recId ? Number(recId) : undefined;
      await updatePostCategoryAgeApi({
        rec_id: numericRecId,
        post_code: pCode,
        categories: categories.map((c) => ({
          category: c.category,
          pc_id: c.pc_id,
          age_min: c.age_min,
          age_max: c.age_max,
          fee: c.fee,
          enabled: c.enabled ? 1 : 0
        }))
      });

      // Mark current post as configured
      const updatedConfigured = { ...configuredPosts, [selectedPost]: true };
      setConfiguredPosts(updatedConfigured);

      // Check if all posts from Step 1 are configured for Step 6
      if (posts.length > 0) {
        const unconfiguredPosts = posts.filter((post: any) => {
          const val = post.post_code !== undefined && post.post_code !== '' 
            ? String(post.post_code) 
            : post.post_name;
          return !updatedConfigured[val];
        });

        if (unconfiguredPosts.length > 0) {
          const firstUnconfigured = unconfiguredPosts[0];
          const firstUnconfCode = firstUnconfigured.post_code !== undefined && firstUnconfigured.post_code !== '' 
            ? String(firstUnconfigured.post_code) 
            : firstUnconfigured.post_name;

          const toastId = `step6_unconf_${Date.now()}`;
          toast.info(
            () => (
              <div className="flex flex-col gap-2 p-1">
                <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
                  Age & fee criteria saved for current post!
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Post "{firstUnconfigured.post_name || 'Next Post'}" still requires configuration.
                </div>
                <button
                  type="button"
                  onClick={() => toast.dismiss(toastId)}
                  className="self-end px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold shadow-sm transition-colors mt-1"
                >
                  Got it
                </button>
              </div>
            ),
            {
              toastId,
              autoClose: false,
              closeButton: false,
              icon: false,
            }
          );

          setSelectedPost(firstUnconfCode);
          setSaving(false);
          return;
        }
      }

      // All posts configured — finalize Step 6 and advance to Step 7
      if (recId) {
        try {
          await finalizeStep6Api(Number(recId));
        } catch (finalizeErr: any) {
          console.warn("Could not finalize step 6:", finalizeErr);
        }
      }

      toast.success("Age reservation & category fee criteria saved for all posts successfully!");
      onNext({
        rec_id: recId,
        configuredPosts: updatedConfigured,
      });
    } catch (err: any) {
      console.error("Failed to save post category age criteria:", err);
      toast.error(err?.message || "Failed to save category age criteria.");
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
                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Step 6: Age for Reservation & Category Fee Configuration
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Configure minimum/maximum age criteria, age relaxation rules, and category application fees per reservation category.
              </p>
            </div>

            {/* Post Selector Dropdown */}
            <div className="w-full sm:w-72 shrink-0">
              <FormSelect
                label="Select Post to Configure"
                name="selectedPost"
                value={selectedPost}
                onChange={(e) => setSelectedPost(e.target.value)}
                required
              >
                <option value="">-- Select a Post --</option>
                {postOptions.map(({ key, val, isConfigured, label }: { key: any; val: string; isConfigured: boolean; label: string }) => (
                  <option
                    key={key}
                    value={val}
                    className={isConfigured ? 'text-emerald-600 font-semibold dark:text-emerald-400' : ''}
                    style={isConfigured ? { color: '#059669', fontWeight: '600' } : undefined}
                  >
                    {label}
                  </option>
                ))}
              </FormSelect>
            </div>
          </div>

          {/* Guidelines Banner (matching Step 4 style) */}
          <div className="p-4 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-xl flex items-start gap-3 text-sm text-blue-800 dark:text-blue-300 mb-6">
            <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="font-semibold mb-1">Configuration Guidelines:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-blue-700 dark:text-blue-300">
                <li>Toggle <strong>"Include in Form"</strong> to enable or disable reservation category rules for the selected post.</li>
                <li>Set <strong>"Min Age"</strong> and <strong>"Max Age"</strong> (including category age relaxation limits).</li>
                <li>Set <strong>"Application Fee (₹)"</strong> for each category (enter 0 for fee-exempted categories).</li>
                <li>Use Search, Filter, and Sort controls below to easily manage category criteria.</li>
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
                placeholder="Search category name..."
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
                  <option value="all">All Categories</option>
                  <option value="included">Included Only</option>
                  <option value="exempted">Fee Exempted (₹0)</option>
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
                  <option value="name_asc">Category (A - Z)</option>
                  <option value="max_age_desc">Max Age (High to Low)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Loading / Error State */}
          {loading ? (
            <div className="flex items-center justify-center py-16 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin mr-3" />
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading reservation category criteria...</span>
            </div>
          ) : error ? (
            <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          ) : paginatedItems.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {searchQuery || filterStatus !== 'all' ? "No categories match your search/filter criteria." : "No reservation categories found."}
              </p>
            </div>
          ) : (
            /* Category Age List */
            <div className="space-y-3">
              {paginatedItems.map((item, index) => {
                const actualIndex = (currentPage - 1) * pageSize + index;

                return (
                  <div
                    key={item.category}
                    className={`flex flex-col xl:flex-row xl:items-center justify-between p-3.5 bg-white dark:bg-slate-800 rounded-xl border transition-all duration-200 gap-3 ${
                      item.enabled
                        ? 'border-slate-200 dark:border-slate-700 shadow-sm hover:border-slate-300 dark:hover:border-slate-600'
                        : 'border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/50 opacity-75'
                    }`}
                  >
                    {/* Left: Row Number & Category Name */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-7 h-7 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-200/60 dark:border-blue-800/60">
                        {actualIndex + 1}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-slate-800 dark:text-white leading-snug break-words">
                            {item.category}
                          </h4>
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded shrink-0">
                            ID: {item.pc_id || actualIndex + 1}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Min Age, Max Age, Fee (₹), and Enabled Toggle */}
                    <div className="flex flex-wrap items-center gap-3 xl:gap-5 shrink-0 self-end xl:self-center">
                      {/* Min Age Input */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-500 dark:text-slate-400">Min Age:</span>
                        <input
                          type="number"
                          min={14}
                          max={60}
                          disabled={!item.enabled}
                          value={item.age_min}
                          onChange={(e) => handleCategoryChange(item.category, 'age_min', Number(e.target.value))}
                          className="w-16 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-200 text-center focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                        />
                      </div>

                      {/* Max Age Input */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-500 dark:text-slate-400">Max Age:</span>
                        <input
                          type="number"
                          min={18}
                          max={70}
                          disabled={!item.enabled}
                          value={item.age_max}
                          onChange={(e) => handleCategoryChange(item.category, 'age_max', Number(e.target.value))}
                          className="w-16 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-200 text-center focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                        />
                      </div>

                      {/* Application Fee (₹) Input */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-500 dark:text-slate-400">Fee (₹):</span>
                        <input
                          type="number"
                          min={0}
                          max={10000}
                          disabled={!item.enabled}
                          value={item.fee}
                          onChange={(e) => handleCategoryChange(item.category, 'fee', Number(e.target.value))}
                          className="w-20 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-800 dark:text-slate-200 text-center focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                        />
                      </div>

                      {/* Include for this Post Toggle */}
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          onChange={() => handleToggleEnabled(item.category)}
                          className="w-4 h-4 text-blue-600 rounded border-slate-300 dark:border-slate-600 focus:ring-blue-500 dark:bg-slate-700"
                        />
                        <span className={`text-xs font-medium ${item.enabled ? 'text-slate-700 dark:text-slate-200 font-semibold' : 'text-slate-400 dark:text-slate-500'}`}>
                          Include in Form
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
                <strong className="text-slate-700 dark:text-slate-200">{filteredAndSorted.length}</strong> categories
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
            disabled={saving || loading || !selectedPost}
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save & Proceed to Step 7'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Step6AgeReservation;
