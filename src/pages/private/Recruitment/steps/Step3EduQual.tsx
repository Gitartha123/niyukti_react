import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Button from '../../../../components/Button/Button';
import FormSelect from '../../../../components/Forms/ForminputSelect';
import {
  getPostQualificationsApi,
  updatePostQualificationsApi,
  getConfiguredPostsStep3Api,
  finalizeStep3Api,
  type PostQualificationItem
} from '../../../../api/recruitmentApi';
import {
  GraduationCap,
  Loader2,
  AlertCircle,
  GripVertical,
  Info,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { toast } from 'react-toastify';

interface Step3Props {
  step1Data?: any;
  initialData?: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

const Step3EduQual: React.FC<Step3Props> = ({ step1Data, initialData, onNext, onBack }) => {
  const [selectedPost, setSelectedPost] = useState<string>(initialData?.selectedPost || '');
  const [qualifications, setQualifications] = useState<PostQualificationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Map of configured post_codes for Step 3
  const [configuredPosts, setConfiguredPosts] = useState<Record<string, boolean>>(initialData?.configuredPosts || {});

  // Drag & drop state for reordering qualifications
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Search, Filter, Sort, and Pagination states (10 rows per page)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'included' | 'mandatory'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'name_asc' | 'name_desc' | 'mandatory_first'>('default');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 10;

  // Extract posts and recId from step 1 data or initialData
  const posts = step1Data?.postDetails || [];
  const recId = step1Data?.rec_id || initialData?.rec_id || (new URLSearchParams(window.location.search)).get('recId');

  // Set default selected post on mount or when posts load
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

  // Memoized post select options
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

  // Load which posts have already been configured for Step 3 on mount
  useEffect(() => {
    if (!recId) return;
    const numericRecId = Number(recId);
    if (isNaN(numericRecId) || numericRecId <= 0) return;

    getConfiguredPostsStep3Api(numericRecId)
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
        console.warn('Could not load Step 3 configured posts status:', err);
      });
  }, [recId]);

  // Fetch qualifications for selected post
  const fetchQualifications = useCallback(async (pCodeStr: string) => {
    const pCode = Number(pCodeStr);
    if (isNaN(pCode) || pCode <= 0) return;

    setLoading(true);
    setError(null);
    try {
      const res = await getPostQualificationsApi(pCode);
      if (res && res.data) {
        setQualifications(res.data);
      }
    } catch (err: any) {
      console.error("Failed to fetch post qualifications:", err);
      setError(err?.message || "Failed to load educational qualifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedPost) {
      fetchQualifications(selectedPost);
    }
  }, [selectedPost, fetchQualifications]);

  // Derived filtered & sorted items
  const filteredAndSorted = useMemo(() => {
    let list = [...qualifications];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(item =>
        (item.q_displayname && item.q_displayname.toLowerCase().includes(q)) ||
        (item.q_name && item.q_name.toLowerCase().includes(q))
      );
    }

    // Status filter
    if (filterStatus === 'included') {
      list = list.filter(item => item.enabled);
    } else if (filterStatus === 'mandatory') {
      list = list.filter(item => item.mendatory);
    }

    // Sorting
    if (sortBy === 'name_asc') {
      list.sort((a, b) => (a.q_displayname || a.q_name).localeCompare(b.q_displayname || b.q_name));
    } else if (sortBy === 'name_desc') {
      list.sort((a, b) => (b.q_displayname || b.q_name).localeCompare(a.q_displayname || a.q_name));
    } else if (sortBy === 'mandatory_first') {
      list.sort((a, b) => (b.mendatory ? 1 : 0) - (a.mendatory ? 1 : 0));
    }

    return list;
  }, [qualifications, searchQuery, filterStatus, sortBy]);

  // Paginated items (10 rows per page)
  const totalPages = Math.ceil(filteredAndSorted.length / pageSize) || 1;
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, currentPage, pageSize]);

  // Toggle qualification enabled state
  const handleToggleEnabled = useCallback((qName: string) => {
    setQualifications(prev => prev.map(item => {
      if (item.q_name === qName) {
        const nextEnabled = !item.enabled;
        return {
          ...item,
          enabled: nextEnabled,
          mendatory: nextEnabled ? item.mendatory : false,
        };
      }
      return item;
    }));
  }, []);

  // Toggle qualification mandatory state
  const handleToggleMandatory = useCallback((qName: string) => {
    setQualifications(prev => prev.map(item => {
      if (item.q_name === qName) {
        const nextMandatory = !item.mendatory;
        return {
          ...item,
          mendatory: nextMandatory,
          enabled: nextMandatory ? true : item.enabled,
        };
      }
      return item;
    }));
  }, []);

  // Drag & drop handlers for reordering
  const handleDragStart = useCallback((e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  }, [dragOverIndex]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    setQualifications(prev => {
      const updated = [...prev];
      const [movedItem] = updated.splice(draggedIndex, 1);
      updated.splice(dropIndex, 0, movedItem);

      return updated.map((item, idx) => ({
        ...item,
        slno: idx + 1,
      }));
    });

    setDraggedIndex(null);
    setDragOverIndex(null);
  }, [draggedIndex]);

  const handleDragEnd = useCallback(() => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  }, []);

  // Save current post qualifications and proceed or prompt for next unconfigured post
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost) return;
    const pCode = Number(selectedPost);
    if (isNaN(pCode) || pCode <= 0) return;

    setSaving(true);
    try {
      await updatePostQualificationsApi({
        rec_id: recId ? Number(recId) : undefined,
        post_code: pCode,
        qualifications: qualifications.map((q, idx) => ({
          q_name: q.q_name,
          enabled: q.enabled,
          mendatory: q.mendatory,
          slno: idx + 1,
        })),
      });

      const updatedConfigured = { ...configuredPosts, [String(selectedPost)]: true };
      setConfiguredPosts(updatedConfigured);

      // Verify if any posts remain unconfigured
      if (posts.length > 0) {
        const allPostCodes = posts.map((p: any, idx: number) =>
          p.post_code !== undefined && p.post_code !== '' ? String(p.post_code) : (p.post_name || `post_${idx}`)
        );
        const unconfiguredCodes = allPostCodes.filter((c: string) => !updatedConfigured[c]);

        if (unconfiguredCodes.length > 0) {
          const firstUnconfCode = unconfiguredCodes[0];
          const unconfObj = posts.find((p: any, idx: number) => {
            const val = p.post_code !== undefined && p.post_code !== '' ? String(p.post_code) : (p.post_name || `post_${idx}`);
            return val === firstUnconfCode;
          });
          const unconfName = unconfObj?.post_name || `Post ${firstUnconfCode}`;

          // Persistent toast with "Got it" button
          const toastId = `unconfigured-post-step3-${firstUnconfCode}`;
          toast.dismiss(toastId);
          toast.info(
            ({ closeToast }: { closeToast: () => void }) => (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium text-slate-800 dark:text-white">
                  ✅ Current post saved!
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Please select and configure the remaining post:{' '}
                  <strong className="text-blue-600 dark:text-blue-400">{unconfName}</strong>
                </p>
                <button
                  type="button"
                  onClick={closeToast}
                  className="mt-1 self-start text-xs font-semibold px-3 py-1 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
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

      // All posts configured — finalize Step 3 in DB and advance to Step 4
      if (recId) {
        try {
          await finalizeStep3Api(Number(recId));
        } catch (finalizeErr: any) {
          console.warn("Could not finalize step 3:", finalizeErr);
        }
      }

      toast.success("Educational qualifications configured for all posts successfully!");
      onNext({
        rec_id: recId,
        configuredPosts: updatedConfigured,
      });
    } catch (err: any) {
      console.error("Failed to save post qualifications:", err);
      toast.error(err?.message || "Failed to save educational qualifications.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step Header */}
        <div>
          <div className="border-b border-slate-200 dark:border-slate-700 pb-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Step 3: Educational Qualification
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Configure required & mandatory educational qualifications for each post in this recruitment.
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

          {/* Alert / Instructions Banner */}
          <div className="p-4 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-xl flex items-start gap-3 text-sm text-blue-800 dark:text-blue-300 mb-6">
            <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="font-semibold mb-1">Configuration Guidelines:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-blue-700 dark:text-blue-300">
                <li>Toggle <strong>"Include in Form"</strong> to enable or disable a qualification for the selected post.</li>
                <li>Toggle <strong>"Mandatory"</strong> to make the qualification compulsory for candidate registration.</li>
                <li>Drag the card handles <GripVertical className="w-3.5 h-3.5 inline mx-0.5" /> to reorder qualification display order.</li>
                <li>Use Search, Filter, and Sort controls below to easily locate qualifications.</li>
              </ul>
            </div>
          </div>

          {/* Search, Filter, Sort Toolbar */}
          <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search qualifications..."
                className="w-full text-xs pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Filter & Sort Controls */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
              {/* Filter By Status */}
              <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter:</span>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-blue-500"
                >
                  <option value="all">All Qualifications</option>
                  <option value="included">Included Only</option>
                  <option value="mandatory">Mandatory Only</option>
                </select>
              </div>

              {/* Sort By */}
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
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading educational qualifications...</span>
            </div>
          ) : error ? (
            <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          ) : paginatedItems.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {searchQuery || filterStatus !== 'all' ? "No qualifications match your search/filter criteria." : "No master qualifications found in database."}
              </p>
            </div>
          ) : (
            /* Qualifications List */
            <div className="space-y-3">
              {paginatedItems.map((item, index) => {
                const actualIndex = (currentPage - 1) * pageSize + index;
                const isDragging = draggedIndex === actualIndex;
                const isOver = dragOverIndex === actualIndex;

                return (
                  <div
                    key={item.q_name}
                    draggable
                    onDragStart={(e) => handleDragStart(e, actualIndex)}
                    onDragOver={(e) => handleDragOver(e, actualIndex)}
                    onDrop={(e) => handleDrop(e, actualIndex)}
                    onDragEnd={handleDragEnd}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-white dark:bg-slate-800 rounded-xl border transition-all duration-200 gap-3 ${
                      isDragging
                        ? 'opacity-40 border-blue-400 dark:border-blue-500 scale-[0.99] shadow-lg'
                        : isOver
                        ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md bg-blue-50/50 dark:bg-blue-950/20'
                        : item.enabled
                        ? 'border-slate-200 dark:border-slate-700 shadow-sm hover:border-slate-300 dark:hover:border-slate-600'
                        : 'border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/50 opacity-75'
                    }`}
                  >
                    {/* Left: Drag Handle & Full Name */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className="cursor-grab active:cursor-grabbing p-1.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors shrink-0"
                        title="Drag to reorder qualification"
                      >
                        <GripVertical className="w-5 h-5" />
                      </div>

                      <div className="w-7 h-7 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-200/60 dark:border-blue-800/60">
                        {actualIndex + 1}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-slate-800 dark:text-white leading-snug break-words">
                            {item.q_displayname || item.q_name}
                          </h4>
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded shrink-0">
                            {item.q_name}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Toggles for Enabled & Mandatory */}
                    <div className="flex items-center gap-4 sm:gap-6 shrink-0 self-end sm:self-center">
                      {/* Include for this Post Toggle */}
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          onChange={() => handleToggleEnabled(item.q_name)}
                          className="w-4 h-4 text-blue-600 rounded border-slate-300 dark:border-slate-600 focus:ring-blue-500 dark:bg-slate-700"
                        />
                        <span className={`text-xs font-medium ${item.enabled ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500'}`}>
                          Include in Form
                        </span>
                      </label>

                      {/* Mandatory Toggle */}
                      <label
                        className={`flex items-center gap-2 select-none ${
                          item.enabled ? 'cursor-pointer' : 'cursor-not-allowed opacity-40'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={!item.enabled}
                          checked={item.mendatory}
                          onChange={() => handleToggleMandatory(item.q_name)}
                          className="w-4 h-4 text-red-600 rounded border-slate-300 dark:border-slate-600 focus:ring-red-500 dark:bg-slate-700"
                        />
                        <span className={`text-xs font-medium ${item.mendatory ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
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
                <strong className="text-slate-700 dark:text-slate-200">{filteredAndSorted.length}</strong> qualifications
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
              'Save & Proceed to Step 4'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Step3EduQual;
