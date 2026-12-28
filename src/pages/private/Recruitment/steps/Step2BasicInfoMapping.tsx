import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Button from '../../../../components/Button/Button';
import FormSelect from '../../../../components/Forms/ForminputSelect';
import {
  getSectionsApi,
  reorderSectionsApi,
  getPostFieldsApi,
  updatePostFieldsApi,
  getConfiguredPostsApi,
  finalizeStep2Api,
  getPostFieldOptionsApi,
  savePostFieldOptionsApi,
  type SectionItem,
  type PostFieldItem,
  type PostFieldOptionItem,
  type PostFieldOptionsData
} from '../../../../api/recruitmentApi';
import {
  Layers,
  Loader2,
  AlertCircle,
  Plus,
  Minus,
  GripVertical,
  Edit2,
  Check,
  X,
  ListChecks,
  Trash2,
  ArrowUp,
  ArrowDown,
  Info
} from 'lucide-react';
import { toast } from 'react-toastify';

interface Step2Props {
  step1Data?: any;
  initialData?: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

const Step2BasicInfoMapping: React.FC<Step2Props> = ({ step1Data, initialData, onNext, onBack }) => {
  const [selectedPost, setSelectedPost] = useState(initialData?.selectedPost || '');
  const [sections, setSections] = useState<SectionItem[]>([]);
  const [loadingSections, setLoadingSections] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Map of configured post_codes
  const [configuredPosts, setConfiguredPosts] = useState<Record<string, boolean>>(initialData?.configuredPosts || {});

  // Active expanded section (by default 1st section)
  const [activeSectionId, setActiveSectionId] = useState<number | null>(null);

  // Section Drag & drop state
  const [draggedSecIndex, setDraggedSecIndex] = useState<number | null>(null);
  const [dragOverSecIndex, setDragOverSecIndex] = useState<number | null>(null);

  // Post Fields state for the active section
  const [postFieldsMap, setPostFieldsMap] = useState<Record<number, PostFieldItem[]>>({});
  const [loadingFields, setLoadingFields] = useState<Record<number, boolean>>({});

  // Field drag & drop state
  const [draggedFieldIndex, setDraggedFieldIndex] = useState<number | null>(null);
  const [dragOverFieldIndex, setDragOverFieldIndex] = useState<number | null>(null);

  // Inline edit state for field row: { secId, fieldname, fieldlabel, field_placeholder }
  const [editingField, setEditingField] = useState<{
    secId: number;
    fieldname: string;
    fieldlabel: string;
    field_placeholder: string;
  } | null>(null);

  // Office/post-scoped option choices modal state
  const [optionsModal, setOptionsModal] = useState<{
    meta: PostFieldOptionsData;
    options: PostFieldOptionItem[];
    loading: boolean;
    saving: boolean;
    error: string | null;
  } | null>(null);

  const hasConfigurableOptions = (field: PostFieldItem): boolean => {
    const t = String(field.input_type || '').toLowerCase().trim();
    const src = String(field.dropdown_src || '').toLowerCase().trim();
    return (
      t === 'dropdown' ||
      t === 'select' ||
      t === 'radio' ||
      t === 'checkbox' ||
      src === 'exam_language' ||
      src === 'exam_center' ||
      src === 'rcategory'
    );
  };

  const handleOpenOptionsModal = async (field: PostFieldItem) => {
    const pCode = Number(selectedPost);
    if (isNaN(pCode) || pCode <= 0) {
      toast.error('Please select a post first.');
      return;
    }
    setOptionsModal({
      meta: {
        fieldname: field.fieldname,
        fieldlabel: field.fieldlabel || field.fieldname,
        input_type: field.input_type || 'select',
        mode: 'pair',
        sourceKind: 'custom',
        readOnly: false,
        isDefault: false,
        maxLength: 50,
        itemLabel: 'Choice Label',
        options: [],
      },
      options: [],
      loading: true,
      saving: false,
      error: null,
    });
    try {
      const res = await getPostFieldOptionsApi(pCode, field.fieldname);
      if (res?.success && res.data) {
        setOptionsModal({
          meta: res.data,
          options: (res.data.options || []).map((o) => ({
            dropdown_id: o.dropdown_id,
            dropdown_text: o.dropdown_text || '',
            dropdown_value: o.dropdown_value || '',
          })),
          loading: false,
          saving: false,
          error: null,
        });
      }
    } catch (err: any) {
      setOptionsModal((prev) =>
        prev
          ? {
              ...prev,
              loading: false,
              error: err?.response?.data?.message || 'Failed to load choices.',
            }
          : null
      );
    }
  };

  const handleResetToDefaults = async () => {
    if (!optionsModal) return;
    const pCode = Number(selectedPost);
    if (isNaN(pCode) || pCode <= 0) return;
    setOptionsModal((prev) => (prev ? { ...prev, saving: true, error: null } : null));
    try {
      const res = await savePostFieldOptionsApi({
        post_code: pCode,
        fieldname: optionsModal.meta.fieldname,
        options: [],
        resetToDefault: true,
      });
      toast.success(res?.message || 'Reverted to default choices for this office and post.');
      setOptionsModal(null);
    } catch (err: any) {
      setOptionsModal((prev) =>
        prev
          ? {
              ...prev,
              saving: false,
              error: err?.response?.data?.message || 'Failed to reset to default choices.',
            }
          : null
      );
    }
  };

  const handleSaveOptionsModal = async () => {
    if (!optionsModal) return;
    const pCode = Number(selectedPost);
    const { meta, options } = optionsModal;
    const isSingle = meta.mode === 'single';

    const seen = new Set<string>();
    for (let i = 0; i < options.length; i++) {
      const label = options[i].dropdown_text.trim();
      const val = (isSingle ? label : options[i].dropdown_value.trim());
      if (!label || (!isSingle && !val)) {
        setOptionsModal((prev) =>
          prev
            ? {
                ...prev,
                error: isSingle
                  ? `Choice #${i + 1}: name cannot be empty.`
                  : `Choice #${i + 1}: both label and value are required.`,
              }
            : null
        );
        return;
      }
      const key = val.toLowerCase();
      if (seen.has(key)) {
        setOptionsModal((prev) =>
          prev ? { ...prev, error: `Duplicate value "${val}" is not allowed.` } : null
        );
        return;
      }
      seen.add(key);
    }

    setOptionsModal((prev) => (prev ? { ...prev, saving: true, error: null } : null));
    try {
      const payloadOptions = options.map((o) => ({
        dropdown_text: o.dropdown_text.trim(),
        dropdown_value: isSingle ? o.dropdown_text.trim() : o.dropdown_value.trim(),
      }));
      const res = await savePostFieldOptionsApi({
        post_code: pCode,
        fieldname: meta.fieldname,
        options: payloadOptions,
      });
      toast.success(res?.message || 'Choices saved for this office and post.');
      setOptionsModal(null);
    } catch (err: any) {
      setOptionsModal((prev) =>
        prev
          ? {
              ...prev,
              saving: false,
              error: err?.response?.data?.message || 'Failed to save choices.',
            }
          : null
      );
    }
  };

  // Extract posts from step 1 data
  const posts = step1Data?.postDetails || [];
  const recId = step1Data?.rec_id || initialData?.rec_id || (new URLSearchParams(window.location.search)).get('recId');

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

  // Fetch sections when recId or selectedPost changes
  useEffect(() => {
    if (recId) {
      fetchSections();
    }
  }, [recId, selectedPost]);

  // Fetch post fields when activeSectionId or selectedPost changes
  useEffect(() => {
    if (activeSectionId && selectedPost) {
      fetchPostFields(activeSectionId);
    }
  }, [activeSectionId, selectedPost]);

  // Load which posts have already been configured (persisted in DB) on mount
  useEffect(() => {
    if (!recId) return;
    const numericRecId = Number(recId);
    if (isNaN(numericRecId) || numericRecId <= 0) return;

    getConfiguredPostsApi(numericRecId)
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
        console.warn('Could not load configured posts status:', err);
      });
  }, [recId]);

  const fetchSections = async () => {
    if (!recId) return;
    setLoadingSections(true);
    setError(null);
    try {
      const pCode = selectedPost ? Number(selectedPost) : undefined;
      const res = await getSectionsApi(Number(recId), isNaN(pCode as number) ? undefined : pCode);
      if (res && res.data) {
        const sorted = [...res.data].sort((a, b) => Number(a.sec_poition) - Number(b.sec_poition));
        setSections(sorted);
        // Default open 1st section on initial load if no section is active
        if (sorted.length > 0 && activeSectionId === null) {
          setActiveSectionId(sorted[0].sec_id);
        }
        // NOTE: Do NOT auto-mark as configured here — only mark when user explicitly saves
      }
    } catch (err: any) {
      console.error("Failed to fetch sections:", err);
      setError(err.message || "Failed to load section configuration.");
    } finally {
      setLoadingSections(false);
    }
  };

  const fetchPostFields = async (secId: number) => {
    const pCode = selectedPost ? Number(selectedPost) : 0;
    if (isNaN(pCode) || pCode <= 0) return;

    setLoadingFields(prev => ({ ...prev, [secId]: true }));
    try {
      const res = await getPostFieldsApi(pCode, secId);
      if (res && res.data) {
        setPostFieldsMap(prev => ({
          ...prev,
          [secId]: res.data
        }));
      }
    } catch (err: any) {
      console.error(`Failed to fetch fields for sec ${secId}:`, err);
    } finally {
      setLoadingFields(prev => ({ ...prev, [secId]: false }));
    }
  };

  // Section Drag and drop handlers
  const handleSecDragStart = useCallback((e: React.DragEvent<HTMLDivElement>, index: number) => {
    if (draggedFieldIndex !== null) {
      e.preventDefault();
      return;
    }
    setDraggedSecIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  }, [draggedFieldIndex]);

  const handleSecDragOver = useCallback((e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    if (draggedFieldIndex !== null) return;
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSecIndex !== index) {
      setDragOverSecIndex(index);
    }
  }, [draggedFieldIndex, dragOverSecIndex]);

  const handleSecDrop = useCallback((e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedFieldIndex !== null) return;
    if (draggedSecIndex === null || draggedSecIndex === dropIndex) {
      setDraggedSecIndex(null);
      setDragOverSecIndex(null);
      return;
    }

    setSections(prev => {
      const updated = [...prev];
      const [movedItem] = updated.splice(draggedSecIndex, 1);
      updated.splice(dropIndex, 0, movedItem);

      return updated.map((item, idx) => ({
        ...item,
        sec_poition: idx + 1,
      }));
    });
    setDraggedSecIndex(null);
    setDragOverSecIndex(null);
  }, [draggedFieldIndex, draggedSecIndex]);

  const handleSecDragEnd = useCallback(() => {
    setDraggedSecIndex(null);
    setDragOverSecIndex(null);
  }, []);

  // Toggle active section (ONLY called when + / - icon is clicked)
  const toggleSection = useCallback((secId: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveSectionId(prev => {
      const nextId = prev === secId ? null : secId;
      if (nextId) {
        setTimeout(() => {
          const el = document.getElementById(`section-card-${nextId}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }, 150);
      }
      return nextId;
    });
  }, []);

  // Post Field Drag and Drop Handlers
  const handleFieldDragStart = (e: React.DragEvent<HTMLTableRowElement>, index: number) => {
    e.stopPropagation();
    setDraggedFieldIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };

  const handleFieldDragOver = (e: React.DragEvent<HTMLTableRowElement>, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverFieldIndex !== index) {
      setDragOverFieldIndex(index);
    }
  };

  const handleFieldDrop = async (e: React.DragEvent<HTMLTableRowElement>, secId: number, dropIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggedFieldIndex === null || draggedFieldIndex === dropIndex) {
      setDraggedFieldIndex(null);
      setDragOverFieldIndex(null);
      return;
    }

    const currentFields = postFieldsMap[secId] || [];
    const updated = [...currentFields];
    const [movedItem] = updated.splice(draggedFieldIndex, 1);
    updated.splice(dropIndex, 0, movedItem);

    const reindexed = updated.map((item, idx) => ({
      ...item,
      field_order: idx + 1,
    }));

    setPostFieldsMap(prev => ({ ...prev, [secId]: reindexed }));
    setDraggedFieldIndex(null);
    setDragOverFieldIndex(null);

    // Save field order to backend
    try {
      const pCode = Number(selectedPost);
      await updatePostFieldsApi({
        post_code: pCode,
        sec_id: secId,
        fields: reindexed.map((f, idx) => ({
          fieldname: f.fieldname,
          fieldlabel: f.fieldlabel,
          field_placeholder: f.field_placeholder,
          enabled: f.enabled ? 1 : 0,
          mendatory: f.mendatory ? 1 : 0,
          field_order: idx + 1,
        })),
      });
    } catch (err: any) {
      console.error("Failed to reorder fields:", err);
      toast.error("Failed to save field order.");
    }
  };

  const handleFieldDragEnd = (e: React.DragEvent<HTMLTableRowElement>) => {
    e.stopPropagation();
    setDraggedFieldIndex(null);
    setDragOverFieldIndex(null);
  };

  // Toggle Field Enabled / Mandatory
  const handleToggleFieldProp = async (secId: number, fieldname: string, prop: 'enabled' | 'mendatory') => {
    const currentFields = postFieldsMap[secId] || [];
    const updated = currentFields.map(f => {
      if (f.fieldname === fieldname) {
        return { ...f, [prop]: !f[prop] };
      }
      return f;
    });

    setPostFieldsMap(prev => ({ ...prev, [secId]: updated }));

    try {
      const pCode = Number(selectedPost);
      await updatePostFieldsApi({
        post_code: pCode,
        sec_id: secId,
        fields: updated.map(f => ({
          fieldname: f.fieldname,
          fieldlabel: f.fieldlabel,
          field_placeholder: f.field_placeholder,
          enabled: f.enabled ? 1 : 0,
          mendatory: f.mendatory ? 1 : 0,
          field_order: f.field_order,
        })),
      });
    } catch (err: any) {
      console.error(`Failed to update field ${prop}:`, err);
      toast.error("Failed to update field setting.");
    }
  };

  // Save Inline Field Edit (Label & Placeholder)
  const handleSaveFieldEdit = async () => {
    if (!editingField) return;
    const { secId, fieldname, fieldlabel, field_placeholder } = editingField;

    const currentFields = postFieldsMap[secId] || [];
    const updated = currentFields.map(f => {
      if (f.fieldname === fieldname) {
        return { ...f, fieldlabel, field_placeholder };
      }
      return f;
    });

    setPostFieldsMap(prev => ({ ...prev, [secId]: updated }));
    setEditingField(null);

    try {
      const pCode = Number(selectedPost);
      await updatePostFieldsApi({
        post_code: pCode,
        sec_id: secId,
        fields: updated.map(f => ({
          fieldname: f.fieldname,
          fieldlabel: f.fieldlabel,
          field_placeholder: f.field_placeholder,
          enabled: f.enabled ? 1 : 0,
          mendatory: f.mendatory ? 1 : 0,
          field_order: f.field_order,
        })),
      });
      toast.success("Field configuration updated.");
    } catch (err: any) {
      console.error("Failed to save field edit:", err);
      toast.error("Failed to save field label/placeholder.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost) {
      toast.error("Please select a post first.");
      return;
    }

    setSaving(true);
    try {
      if (recId && sections.length > 0) {
        await reorderSectionsApi({
          rec_id: Number(recId),
          post_code: selectedPost ? Number(selectedPost) : undefined,
          sections: sections.map((s, idx) => ({
            sec_id: s.sec_id,
            sec_poition: idx + 1,
            sec_active: s.sec_active ? 1 : 0,
          })),
        });
        toast.success("Section layout saved successfully.");
      }

      const updatedConfigured = { ...configuredPosts, [String(selectedPost)]: true };
      setConfiguredPosts(updatedConfigured);

      // Verify all posts are configured before proceeding to Step 3
      if (posts.length > 0) {
        const allPostCodes = posts.map((p: any, idx: number) =>
          p.post_code !== undefined && p.post_code !== '' ? String(p.post_code) : (p.post_name || `post_${idx}`)
        );
        const unconfiguredCodes = allPostCodes.filter((pCode: string) => !updatedConfigured[pCode]);

        if (unconfiguredCodes.length > 0) {
          const firstUnconfCode = unconfiguredCodes[0];
          const unconfObj = posts.find((p: any, idx: number) => {
            const val = p.post_code !== undefined && p.post_code !== '' ? String(p.post_code) : (p.post_name || `post_${idx}`);
            return val === firstUnconfCode;
          });
          const unconfName = unconfObj?.post_name || `Post ${firstUnconfCode}`;

          // Persistent toast with a "Got it" dismiss button
          const toastId = `unconfigured-post-${firstUnconfCode}`;
          toast.dismiss(toastId); // dismiss any existing one first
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
          return;
        }
      }

      // All posts configured — finalize Step 2 in the backend
      if (recId) {
        try {
          await finalizeStep2Api(Number(recId));
        } catch (finalizeErr: any) {
          console.warn('finalizeStep2 failed (non-critical):', finalizeErr);
        }
      }

      onNext({
        rec_id: recId ? Number(recId) : undefined,
        selectedPost,
        sections,
        postFieldsMap,
        configuredPosts: updatedConfigured
      });
    } catch (err: any) {
      console.error("Failed to save sections:", err);
      toast.error(err.message || "Failed to save section positions.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step Header */}
        <div className="border-b border-slate-200 dark:border-slate-700 pb-3 mb-6">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Step 2: Personal info
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure section sequence & post fields for each selected post.
          </p>
        </div>

        {/* Section List with Drag & Drop */}
        <div>
          {/* Header Row with Select Post Dropdown on Extreme Right */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h4 className="text-md font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                Form Sections Layout
                {sections.length > 0 && (
                  <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 px-2.5 py-0.5 rounded-full font-medium">
                    {sections.length} Sections
                  </span>
                )}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Drag section cards to rearrange order. Click the <strong>+ / -</strong> icon to open section fields.
              </p>
            </div>

            <div className="w-full sm:w-72 shrink-0">
              <FormSelect
                label="Select Post"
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

          {loadingSections ? (
            <div className="flex items-center justify-center py-12 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
              <Loader2 className="w-6 h-6 text-blue-600 animate-spin mr-3" />
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading form sections...</span>
            </div>
          ) : error ? (
            <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          ) : sections.length === 0 ? (
            <div className="text-center py-10 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
              <p className="text-sm text-slate-500 dark:text-slate-400">No sections found for this post/recruitment.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sections.map((section, index) => {
                const isDragging = draggedSecIndex === index;
                const isOver = dragOverSecIndex === index;
                const isOpen = activeSectionId === section.sec_id;
                const fieldsList = postFieldsMap[section.sec_id] || [];
                const isLoadingFields = loadingFields[section.sec_id];

                return (
                  <div
                    key={section.sec_id}
                    id={`section-card-${section.sec_id}`}
                    draggable
                    onDragStart={(e) => handleSecDragStart(e, index)}
                    onDragOver={(e) => handleSecDragOver(e, index)}
                    onDrop={(e) => handleSecDrop(e, index)}
                    onDragEnd={handleSecDragEnd}
                    className={`group relative bg-white dark:bg-slate-800 rounded-xl border transition-all duration-200 overflow-hidden ${
                      isDragging
                        ? 'opacity-40 border-blue-400 dark:border-blue-500 scale-[0.99] shadow-lg'
                        : isOver
                        ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md bg-blue-50/50 dark:bg-blue-950/20'
                        : isOpen
                        ? 'border-blue-500/80 shadow-md ring-1 ring-blue-500/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 shadow-sm hover:shadow'
                    }`}
                  >
                    {/* Section Header Row */}
                    <div className="flex items-center justify-between p-4 select-none bg-slate-50/40 dark:bg-slate-800/60 transition-colors">
                      <div className="flex items-center gap-4">
                        {/* Position Badge */}
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-200 dark:border-blue-800/60 flex-shrink-0">
                          #{index + 1}
                        </span>

                        {/* Section Info */}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-800 dark:text-white text-sm">
                              {section.sec_label || section.sec_name}
                            </span>
                            <span className="text-xs font-mono text-slate-400 dark:text-slate-500">
                              (ID: {section.sec_id})
                            </span>
                          </div>
                          {section.sec_name && section.sec_name !== section.sec_label && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {section.sec_name}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Extreme Right Plus/Minus Toggle Icon */}
                      <div className="flex items-center pl-4">
                        <button
                          type="button"
                          onClick={(e) => toggleSection(section.sec_id, e)}
                          className={`p-2 rounded-lg transition-colors flex items-center justify-center cursor-pointer ${
                            isOpen
                              ? 'bg-blue-600 text-white shadow-sm'
                              : 'bg-slate-100 dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 hover:bg-blue-600 hover:text-white'
                          }`}
                          title={isOpen ? "Collapse Section" : "Expand Section Fields"}
                        >
                          {isOpen ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Post Fields Mapping Table/List */}
                    {isOpen && (
                      <div className="border-t border-slate-200 dark:border-slate-700/80 p-4 md:p-6 bg-white dark:bg-slate-900/40 space-y-4">
                        <div className="flex items-center justify-between">
                          <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Post Fields Configuration ({fieldsList.length} Fields)
                          </h5>
                          <span className="text-xs text-slate-400">
                            Drag fields by their handle to reorder sequence within section
                          </span>
                        </div>

                        {isLoadingFields ? (
                          <div className="flex items-center justify-center py-8">
                            <Loader2 className="w-5 h-5 text-blue-600 animate-spin mr-2" />
                            <span className="text-xs text-slate-500">Loading post fields...</span>
                          </div>
                        ) : fieldsList.length === 0 ? (
                          <div className="text-center py-6 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-dashed border-slate-200 dark:border-slate-700">
                            <p className="text-xs text-slate-500">No field mappings found for this section.</p>
                          </div>
                        ) : (
                          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-700 uppercase tracking-wider">
                                <tr>
                                  <th className="p-3 w-10 text-center">Move</th>
                                  <th className="p-3">Field Label</th>
                                  <th className="p-3">Placeholder</th>
                                  <th className="p-3 text-center">Enabled</th>
                                  <th className="p-3 text-center">Mandatory</th>
                                  <th className="p-3 text-center">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200 dark:divide-slate-700/60">
                                {fieldsList.map((field, fIdx) => {
                                  const isEditing = editingField?.secId === section.sec_id && editingField?.fieldname === field.fieldname;
                                  const isFieldDragging = draggedFieldIndex === fIdx;

                                  return (
                                    <tr
                                      key={field.fieldname}
                                      draggable
                                      onDragStart={(e) => handleFieldDragStart(e, fIdx)}
                                      onDragOver={(e) => handleFieldDragOver(e, fIdx)}
                                      onDrop={(e) => handleFieldDrop(e, section.sec_id, fIdx)}
                                      onDragEnd={handleFieldDragEnd}
                                      className={`transition-colors ${
                                        isFieldDragging
                                          ? 'opacity-40 bg-blue-50 dark:bg-blue-950/40'
                                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                                      }`}
                                    >
                                      {/* Drag Handle */}
                                      <td className="p-3 text-center cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600">
                                        <GripVertical className="w-4 h-4 mx-auto" />
                                      </td>

                                      {/* Field Label */}
                                      <td className="p-3">
                                        {isEditing ? (
                                          <input
                                            type="text"
                                            value={editingField.fieldlabel}
                                            onChange={(e) => setEditingField({ ...editingField, fieldlabel: e.target.value })}
                                            className="w-full px-2 py-1 text-xs border border-blue-400 rounded bg-white dark:bg-slate-800 focus:outline-none"
                                          />
                                        ) : (
                                          <span className="font-semibold text-slate-800 dark:text-white">
                                            {field.fieldlabel || field.fieldname}
                                          </span>
                                        )}
                                      </td>

                                      {/* Placeholder */}
                                      <td className="p-3">
                                        {isEditing ? (
                                          <input
                                            type="text"
                                            value={editingField.field_placeholder}
                                            onChange={(e) => setEditingField({ ...editingField, field_placeholder: e.target.value })}
                                            className="w-full px-2 py-1 text-xs border border-blue-400 rounded bg-white dark:bg-slate-800 focus:outline-none"
                                          />
                                        ) : (
                                          <span className="text-slate-500 italic">
                                            {field.field_placeholder || '-'}
                                          </span>
                                        )}
                                      </td>

                                      {/* Enabled Checkbox */}
                                      <td className="p-3 text-center">
                                        <input
                                          type="checkbox"
                                          checked={Boolean(field.enabled)}
                                          onChange={() => handleToggleFieldProp(section.sec_id, field.fieldname, 'enabled')}
                                          className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                                        />
                                      </td>

                                      {/* Mandatory Checkbox */}
                                      <td className="p-3 text-center">
                                        <input
                                          type="checkbox"
                                          checked={Boolean(field.mendatory)}
                                          onChange={() => handleToggleFieldProp(section.sec_id, field.fieldname, 'mendatory')}
                                          className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                                        />
                                      </td>

                                      {/* Edit & Options Action Buttons */}
                                      <td className="p-3 text-center">
                                        {isEditing ? (
                                          <div className="flex items-center justify-center gap-1">
                                            <button
                                              type="button"
                                              onClick={handleSaveFieldEdit}
                                              className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-950/40 rounded"
                                              title="Save"
                                            >
                                              <Check className="w-4 h-4" />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setEditingField(null)}
                                              className="p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                                              title="Cancel"
                                            >
                                              <X className="w-4 h-4" />
                                            </button>
                                          </div>
                                        ) : (
                                          <div className="inline-flex items-center justify-center gap-1.5">
                                            <button
                                              type="button"
                                              onClick={() => setEditingField({
                                                secId: section.sec_id,
                                                fieldname: field.fieldname,
                                                fieldlabel: field.fieldlabel,
                                                field_placeholder: field.field_placeholder || ''
                                              })}
                                              className="px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded transition-colors inline-flex items-center gap-1"
                                            >
                                              <Edit2 className="w-3.5 h-3.5" />
                                              Edit
                                            </button>
                                            {hasConfigurableOptions(field) && (
                                              <button
                                                type="button"
                                                onClick={() => handleOpenOptionsModal(field)}
                                                className="px-2.5 py-1 text-xs font-medium text-[#0c0662] dark:text-indigo-300 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 rounded transition-colors inline-flex items-center gap-1"
                                                title="View or edit selectable choices for this office and post"
                                              >
                                                <ListChecks className="w-3.5 h-3.5" />
                                                Options
                                              </button>
                                            )}
                                          </div>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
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
            className="px-8 bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save & Proceed to Step 3'
            )}
          </Button>
        </div>
      </form>

      {/* Office & Post Option Choices Modal */}
      {optionsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#020024] via-[#0c0662] to-[#090979] text-white border-b-2 border-[#ff7642]">
              <div className="min-w-0">
                <h4 className="text-sm font-bold truncate">
                  Option Values: {optionsModal.meta.fieldlabel}
                </h4>
                <p className="text-[11px] text-indigo-100 truncate">
                  Choices for this office and selected post
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOptionsModal(null)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
              {optionsModal.loading ? (
                <div className="flex items-center justify-center py-8 text-xs text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin mr-2 text-[#090979]" />
                  Loading choices...
                </div>
              ) : optionsModal.meta.readOnly ? (
                <>
                  <div className="flex items-start gap-2 rounded-lg border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/40 p-2.5 text-xs text-indigo-900 dark:text-indigo-200">
                    <Info className="w-4 h-4 shrink-0 mt-0.5 text-indigo-700 dark:text-indigo-400" />
                    <span>
                      These choices are managed under <strong>Reservation Categories</strong> and apply automatically.
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {optionsModal.options.length === 0 ? (
                      <p className="text-xs text-slate-500">No categories configured yet.</p>
                    ) : (
                      optionsModal.options.map((opt, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                        >
                          {opt.dropdown_text}
                        </span>
                      ))
                    )}
                  </div>
                </>
              ) : (
                <>
                  {optionsModal.meta.isDefault ? (
                    <div className="flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-2.5 text-xs text-amber-900 dark:text-amber-200">
                      <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                      <span>
                        Showing default choices. Saving creates a custom list for <strong>this office and post only</strong>.
                      </span>
                    </div>
                  ) : (optionsModal.meta.sourceKind === 'custom' || optionsModal.meta.sourceKind === 'exam_language') && (
                    <div className="flex items-start gap-2 rounded-lg border border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/40 p-2.5 text-xs text-indigo-900 dark:text-indigo-200">
                      <Info className="w-4 h-4 shrink-0 mt-0.5 text-indigo-700 dark:text-indigo-400" />
                      <span>
                        Customized for this office and post only. Other offices continue showing default choices.
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {optionsModal.options.length} choice{optionsModal.options.length === 1 ? '' : 's'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {!optionsModal.meta.isDefault && (optionsModal.meta.sourceKind === 'custom' || optionsModal.meta.sourceKind === 'exam_language') && (
                        <button
                          type="button"
                          disabled={optionsModal.saving}
                          onClick={handleResetToDefaults}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition disabled:opacity-50"
                          title="Remove this office's custom list and follow the default choices again"
                        >
                          Use Defaults
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setOptionsModal((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  error: null,
                                  options: [...prev.options, { dropdown_text: '', dropdown_value: '' }],
                                }
                              : null
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0c0662] hover:bg-[#19127a] text-white text-xs font-semibold transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Choice
                      </button>
                    </div>
                  </div>

                  {optionsModal.options.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/40 p-5 text-center text-xs text-slate-500">
                      No choices added yet. Click <strong>Add Choice</strong> to add one.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {optionsModal.options.map((opt, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-12 gap-2 items-center bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg p-2"
                        >
                          <span className="col-span-1 text-center text-[11px] font-semibold text-slate-500">
                            {idx + 1}
                          </span>
                          <input
                            type="text"
                            maxLength={optionsModal.meta.maxLength || 50}
                            placeholder={optionsModal.meta.itemLabel}
                            value={opt.dropdown_text}
                            onChange={(e) => {
                              const val = e.target.value;
                              setOptionsModal((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      error: null,
                                      options: prev.options.map((item, i) =>
                                        i === idx ? { ...item, dropdown_text: val } : item
                                      ),
                                    }
                                  : null
                              );
                            }}
                            className={`${
                              optionsModal.meta.mode === 'single' ? 'col-span-8' : 'col-span-5'
                            } rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#090979]/20 focus:border-[#090979]`}
                          />
                          {optionsModal.meta.mode === 'pair' && (
                            <input
                              type="text"
                              maxLength={50}
                              placeholder="Value"
                              value={opt.dropdown_value}
                              onChange={(e) => {
                                const val = e.target.value;
                                setOptionsModal((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        error: null,
                                        options: prev.options.map((item, i) =>
                                          i === idx ? { ...item, dropdown_value: val } : item
                                        ),
                                      }
                                    : null
                                );
                              }}
                              className="col-span-3 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#090979]/20 focus:border-[#090979]"
                            />
                          )}
                          <div className="col-span-3 flex items-center justify-end gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                setOptionsModal((prev) => {
                                  if (!prev || idx === 0) return prev;
                                  const next = [...prev.options];
                                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                  return { ...prev, options: next };
                                })
                              }
                              className="p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                              title="Move up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === optionsModal.options.length - 1}
                              onClick={() =>
                                setOptionsModal((prev) => {
                                  if (!prev || idx === prev.options.length - 1) return prev;
                                  const next = [...prev.options];
                                  [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                                  return { ...prev, options: next };
                                })
                              }
                              className="p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                              title="Move down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setOptionsModal((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        error: null,
                                        options: prev.options.filter((_, i) => i !== idx),
                                      }
                                    : null
                                )
                              }
                              className="p-1 rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                              title="Remove"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {optionsModal.error && (
                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                      {optionsModal.error}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2 px-4 py-3 bg-slate-50 dark:bg-slate-800/70 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setOptionsModal(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-white text-xs font-medium transition"
              >
                {optionsModal.meta.readOnly ? 'Close' : 'Cancel'}
              </button>
              {!optionsModal.meta.readOnly && !optionsModal.loading && (
                <button
                  type="button"
                  disabled={optionsModal.saving}
                  onClick={handleSaveOptionsModal}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#020024] to-[#090979] hover:opacity-95 text-white text-xs font-semibold transition disabled:opacity-50"
                >
                  {optionsModal.saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Choices
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Step2BasicInfoMapping;
