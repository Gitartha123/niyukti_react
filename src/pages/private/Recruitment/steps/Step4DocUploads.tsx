import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Button from '../../../../components/Button/Button';
import FormSelect from '../../../../components/Forms/ForminputSelect';
import {
  getPostDocsApi,
  updatePostDocsApi,
  getConfiguredPostsStep4Api,
  finalizeStep4Api,
  getStep2MappedFieldsApi,
  type PostDocItem,
  type Step2MappedFieldItem
} from '../../../../api/recruitmentApi';
import {
  UploadCloud,
  Loader2,
  AlertCircle,
  GripVertical,
  Info,
  Link2,
  X,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { toast } from 'react-toastify';

interface Step4Props {
  step1Data?: any;
  initialData?: any;
  onNext: (data: any) => void;
  onBack: () => void;
}



const Step4DocUploads: React.FC<Step4Props> = ({ step1Data, initialData, onNext, onBack }) => {
  const [selectedPost, setSelectedPost] = useState<string>(initialData?.selectedPost || '');
  const [documents, setDocuments] = useState<PostDocItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Active mapping popover row docname
  const [activeMappingDoc, setActiveMappingDoc] = useState<string | null>(null);

  // Map of configured post_codes for Step 4
  const [configuredPosts, setConfiguredPosts] = useState<Record<string, boolean>>(initialData?.configuredPosts || {});

  // Drag & drop state for reordering documents
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Search, Filter, Sort, and Pagination states (10 rows per page)
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'included' | 'mandatory' | 'mapped'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'name_asc' | 'name_desc' | 'mandatory_first'>('default');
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

  // Load which posts have already been configured for Step 4 on mount
  useEffect(() => {
    if (!recId) return;
    const numericRecId = Number(recId);
    if (isNaN(numericRecId) || numericRecId <= 0) return;

    getConfiguredPostsStep4Api(numericRecId)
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
        console.warn('Could not load Step 4 configured posts status:', err);
      });
  }, [recId]);

  const [step2Fields, setStep2Fields] = useState<Step2MappedFieldItem[]>([]);

  // Memoized dynamic field options combining defaults + Step 2 fields mapped for this post
  const dynamicFieldOptions = useMemo(() => {
    const map = new Map<string, string>();
    
    // Core Step 2 standard defaults
    map.set('category', 'Community / Category (Caste Cert)');
    map.set('physically_handicapped', 'Physically Handicapped (PWD Cert)');
    map.set('cand_id', 'Candidate ID / Reg No');
    map.set('email', 'Email Address');
    map.set('qualification', 'Qualification / Marksheet');
    map.set('experience', 'Experience Certificate');
    map.set('ex_serviceman', 'Ex-Serviceman Certificate');
    map.set('ews_certificate', 'EWS Income Certificate');
    map.set('dob', 'Date of Birth');
    map.set('gender', 'Gender');

    // Add fields dynamically fetched from Step 2 for this post
    step2Fields.forEach((f) => {
      if (f.fieldname) {
        const displayLabel = f.fieldlabel && f.fieldlabel !== f.fieldname
          ? `${f.fieldlabel} (${f.fieldname})`
          : f.fieldname;
        map.set(f.fieldname, displayLabel);
      }
    });

    return [
      { value: '', label: 'None (Default Document)' },
      ...Array.from(map.entries()).map(([value, label]) => ({ value, label }))
    ];
  }, [step2Fields]);

  // Fetch document upload mappings AND Step 2 mapped fields for selected post
  const fetchDocuments = useCallback(async (pCodeStr: string) => {
    const pCode = Number(pCodeStr);
    if (isNaN(pCode) || pCode <= 0) return;

    setLoading(true);
    setError(null);
    try {
      const [resDocs, resFields] = await Promise.all([
        getPostDocsApi(pCode),
        getStep2MappedFieldsApi(pCode).catch(() => ({ success: false, data: [] }))
      ]);
      if (resDocs && resDocs.data) {
        setDocuments(resDocs.data);
      }
      if (resFields && resFields.data && Array.isArray(resFields.data)) {
        setStep2Fields(resFields.data);
      }
    } catch (err: any) {
      console.error("Failed to fetch post document upload mappings:", err);
      setError(err?.message || "Failed to load document upload mappings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedPost) {
      fetchDocuments(selectedPost);
    }
  }, [selectedPost, fetchDocuments]);

  // Derived filtered & sorted items
  const filteredAndSorted = useMemo(() => {
    let list = [...documents];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(item =>
        (item.doc_display && item.doc_display.toLowerCase().includes(q)) ||
        (item.docname && item.docname.toLowerCase().includes(q)) ||
        (item.field_dependancy && item.field_dependancy.toLowerCase().includes(q))
      );
    }

    // Status filter
    if (filterStatus === 'included') {
      list = list.filter(item => item.enabled);
    } else if (filterStatus === 'mandatory') {
      list = list.filter(item => item.mendatory);
    } else if (filterStatus === 'mapped') {
      list = list.filter(item => Boolean(item.field_dependancy));
    }

    // Sorting
    if (sortBy === 'name_asc') {
      list.sort((a, b) => (a.doc_display || a.docname).localeCompare(b.doc_display || b.docname));
    } else if (sortBy === 'name_desc') {
      list.sort((a, b) => (b.doc_display || b.docname).localeCompare(a.doc_display || a.docname));
    } else if (sortBy === 'mandatory_first') {
      list.sort((a, b) => (b.mendatory ? 1 : 0) - (a.mendatory ? 1 : 0));
    }

    return list;
  }, [documents, searchQuery, filterStatus, sortBy]);

  // Paginated items (10 rows per page)
  const totalPages = Math.ceil(filteredAndSorted.length / pageSize) || 1;
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSorted.slice(start, start + pageSize);
  }, [filteredAndSorted, currentPage, pageSize]);

  // Toggle document enabled state
  const handleToggleEnabled = useCallback((docName: string) => {
    setDocuments(prev => prev.map(item => {
      if (item.docname === docName) {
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

  // Toggle document mandatory state
  const handleToggleMandatory = useCallback((docName: string) => {
    setDocuments(prev => prev.map(item => {
      if (item.docname === docName) {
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

  // Update doc size in KB
  const handleDocSizeChange = useCallback((docName: string, sizeVal: number) => {
    setDocuments(prev => prev.map(item => {
      if (item.docname === docName) {
        return { ...item, doc_size: sizeVal };
      }
      return item;
    }));
  }, []);

  // Update field dependency (Field Mapping)
  const handleFieldDependencyChange = useCallback((docName: string, fieldDep: string) => {
    setDocuments(prev => prev.map(item => {
      if (item.docname === docName) {
        return { ...item, field_dependancy: fieldDep };
      }
      return item;
    }));
  }, []);

  // Drag & drop handlers for reordering documents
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

    setDocuments(prev => {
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

  // Submit current post document configuration and proceed or prompt for next unconfigured post
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost) return;
    const pCode = Number(selectedPost);
    if (isNaN(pCode) || pCode <= 0) return;

    setSaving(true);
    try {
      await updatePostDocsApi({
        rec_id: recId ? Number(recId) : undefined,
        post_code: pCode,
        documents: documents.map((d, idx) => ({
          docname: d.docname,
          doc_display: d.doc_display,
          enabled: d.enabled,
          mendatory: d.mendatory,
          slno: idx + 1,
          tab_dependancy: d.tab_dependancy || '',
          field_dependancy: d.field_dependancy || '',
          doc_size: d.doc_size || 100,
        })),
      });

      const updatedConfigured = { ...configuredPosts, [String(selectedPost)]: true };
      setConfiguredPosts(updatedConfigured);

      // Verify if any posts remain unconfigured for Step 4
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
          const toastId = `unconfigured-post-step4-${firstUnconfCode}`;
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

      // All posts configured — finalize Step 4 in DB and advance to Step 5
      if (recId) {
        try {
          await finalizeStep4Api(Number(recId));
        } catch (finalizeErr: any) {
          console.warn("Could not finalize step 4:", finalizeErr);
        }
      }

      toast.success("Document uploads configured for all posts successfully!");
      onNext({
        rec_id: recId,
        configuredPosts: updatedConfigured,
      });
    } catch (err: any) {
      console.error("Failed to save post document upload mappings:", err);
      toast.error(err?.message || "Failed to save document upload mappings.");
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
                <UploadCloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Step 4: Document Uploads Configuration
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Configure required document uploads, max file sizes, and field dependencies for each post.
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
                <li>Toggle <strong>"Include in Form"</strong> to enable or disable document uploads for the selected post.</li>
                <li>Toggle <strong>"Mandatory"</strong> to make the document mandatory for candidates.</li>
                <li>Set <strong>"Max Size (KB)"</strong> allowed for each upload.</li>
                <li>Click the <strong className="inline-flex items-center gap-1"><Link2 className="w-3 h-3" /> Mapping</strong> button for each row to bind dynamic field dependencies.</li>
                <li>Use Search, Filter, and Sort controls below to easily manage documents.</li>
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
                placeholder="Search documents or field mappings..."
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
                  <option value="all">All Documents</option>
                  <option value="included">Included Only</option>
                  <option value="mandatory">Mandatory Only</option>
                  <option value="mapped">Field Mapped Only</option>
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
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading document upload mappings...</span>
            </div>
          ) : error ? (
            <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          ) : paginatedItems.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {searchQuery || filterStatus !== 'all' ? "No documents match your search/filter criteria." : "No master documents found in database."}
              </p>
            </div>
          ) : (
            /* Documents List */
            <div className="space-y-4">
              {paginatedItems.map((item, index) => {
                const actualIndex = (currentPage - 1) * pageSize + index;
                const isDragging = draggedIndex === actualIndex;
                const isOver = dragOverIndex === actualIndex;
                const isMappingOpen = activeMappingDoc === item.docname;

                return (
                  <div
                    key={item.docname}
                    draggable
                    onDragStart={(e) => handleDragStart(e, actualIndex)}
                    onDragOver={(e) => handleDragOver(e, actualIndex)}
                    onDrop={(e) => handleDrop(e, actualIndex)}
                    onDragEnd={handleDragEnd}
                    className={`flex flex-col bg-white dark:bg-slate-800 rounded-xl border transition-all duration-200 ${
                      isDragging
                        ? 'opacity-40 border-blue-400 dark:border-blue-500 scale-[0.99] shadow-lg'
                        : isOver
                        ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md bg-blue-50/50 dark:bg-blue-950/20'
                        : item.enabled
                        ? 'border-slate-200 dark:border-slate-700 shadow-sm hover:border-slate-300 dark:hover:border-slate-600'
                        : 'border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/50 opacity-75'
                    }`}
                  >
                    {/* Main Row Content */}
                    <div className="flex flex-col xl:flex-row xl:items-center justify-between p-3.5 gap-3">
                      {/* Left: Drag Handle & Full Name */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          className="cursor-grab active:cursor-grabbing p-1.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors shrink-0"
                          title="Drag to reorder document"
                        >
                          <GripVertical className="w-5 h-5" />
                        </div>

                        <div className="w-7 h-7 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-200/60 dark:border-blue-800/60">
                          {actualIndex + 1}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-semibold text-slate-800 dark:text-white leading-snug break-words">
                              {item.doc_display || item.docname}
                            </h4>
                            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded shrink-0">
                              {item.docname}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Field Mapping Column with Mapping Button, Size, Toggles */}
                      <div className="flex flex-wrap items-center gap-3 xl:gap-5 shrink-0 self-end xl:self-center">
                        {/* Field Mapping Column & Mapping Button */}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveMappingDoc(prev => prev === item.docname ? null : item.docname)}
                            disabled={!item.enabled}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                              !item.enabled
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                                : item.field_dependancy
                                ? 'bg-purple-50 text-purple-700 border-purple-300 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800 hover:bg-purple-100'
                                : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600 hover:bg-slate-200'
                            }`}
                            title="Configure Field Dependency Mapping"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>Mapping</span>
                            {item.field_dependancy && (
                              <span className="ml-1 px-1.5 py-0.5 rounded bg-purple-200 text-purple-800 dark:bg-purple-900 dark:text-purple-200 text-[10px] font-bold">
                                {item.field_dependancy}
                              </span>
                            )}
                          </button>
                        </div>

                        {/* Max File Size (KB) Selector */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 dark:text-slate-400">Max Size:</span>
                          <select
                            value={item.doc_size || 100}
                            disabled={!item.enabled}
                            onChange={(e) => handleDocSizeChange(item.docname, Number(e.target.value))}
                            className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                          >
                            <option value={50}>50 KB</option>
                            <option value={100}>100 KB</option>
                            <option value={200}>200 KB</option>
                            <option value={500}>500 KB</option>
                            <option value={1000}>1000 KB (1MB)</option>
                            <option value={2000}>2000 KB (2MB)</option>
                          </select>
                        </div>

                        {/* Include for this Post Toggle */}
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={item.enabled}
                            onChange={() => handleToggleEnabled(item.docname)}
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
                            onChange={() => handleToggleMandatory(item.docname)}
                            className="w-4 h-4 text-red-600 rounded border-slate-300 dark:border-slate-600 focus:ring-red-500 dark:bg-slate-700"
                          />
                          <span className={`text-xs font-medium ${item.mendatory ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
                            Mandatory
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Expandable Field Mapping Config Drawer */}
                    {isMappingOpen && (
                      <div className="p-4 bg-purple-50/60 dark:bg-purple-950/30 border-t border-purple-200/80 dark:border-purple-900/60 rounded-b-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex-1 w-full space-y-1">
                          <label className="text-xs font-semibold text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
                            <Link2 className="w-3.5 h-3.5" />
                            Field Mapping Dependency for "{item.doc_display || item.docname}":
                          </label>
                          <p className="text-xs text-purple-700/80 dark:text-purple-300/80">
                            Select or enter the field name this upload depends on (e.g. Caste certificate requested when candidate selects a specific Community/Category).
                          </p>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                          {/* Common Field Dependencies Dropdown */}
                          <select
                            value={item.field_dependancy || ''}
                            onChange={(e) => handleFieldDependencyChange(item.docname, e.target.value)}
                            className="text-xs bg-white dark:bg-slate-900 border border-purple-300 dark:border-purple-800 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-purple-500 shrink-0"
                          >
                            {dynamicFieldOptions.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>

                          {/* Custom Field Name Input */}
                          <input
                            type="text"
                            placeholder="Or enter custom field key..."
                            value={item.field_dependancy || ''}
                            onChange={(e) => handleFieldDependencyChange(item.docname, e.target.value)}
                            className="text-xs bg-white dark:bg-slate-900 border border-purple-300 dark:border-purple-800 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-purple-500 w-44"
                          />

                          <button
                            type="button"
                            onClick={() => setActiveMappingDoc(null)}
                            className="p-1.5 rounded-lg bg-purple-200 text-purple-800 dark:bg-purple-900 dark:text-purple-200 hover:bg-purple-300 transition-colors"
                            title="Close Mapping Panel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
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
                <strong className="text-slate-700 dark:text-slate-200">{filteredAndSorted.length}</strong> documents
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
              'Save & Proceed to Step 5'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Step4DocUploads;
