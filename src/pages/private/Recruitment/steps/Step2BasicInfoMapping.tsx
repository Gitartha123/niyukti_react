import React, { useState, useEffect } from 'react';
import Button from '../../../../components/Button/Button';
import FormSelect from '../../../../components/Forms/ForminputSelect';
import { getSectionsApi, reorderSectionsApi, type SectionItem } from '../../../../api/recruitmentApi';
import { Layers, Loader2, AlertCircle, Plus } from 'lucide-react';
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

  // Drag & drop state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Extract posts from step 1 data
  const posts = step1Data?.postDetails || [];
  const recId = step1Data?.rec_id || initialData?.rec_id;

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

  const fetchSections = async () => {
    if (!recId) return;
    setLoadingSections(true);
    setError(null);
    try {
      const pCode = selectedPost ? Number(selectedPost) : undefined;
      const res = await getSectionsApi(Number(recId), isNaN(pCode as number) ? undefined : pCode);
      if (res && res.data) {
        // Sort by sec_poition
        const sorted = [...res.data].sort((a, b) => Number(a.sec_poition) - Number(b.sec_poition));
        setSections(sorted);
      }
    } catch (err: any) {
      console.error("Failed to fetch sections:", err);
      setError(err.message || "Failed to load section configuration.");
    } finally {
      setLoadingSections(false);
    }
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const updated = [...sections];
    const [movedItem] = updated.splice(draggedIndex, 1);
    updated.splice(dropIndex, 0, movedItem);

    // Re-assign positions
    const reindexed = updated.map((item, idx) => ({
      ...item,
      sec_poition: idx + 1,
    }));

    setSections(reindexed);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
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
          sections: sections.map((s, idx) => ({
            sec_id: s.sec_id,
            sec_poition: idx + 1,
            sec_active: s.sec_active ? 1 : 0,
          })),
        });
        toast.success("Section layout saved successfully.");
      }

      onNext({ selectedPost, sections });
    } catch (err: any) {
      console.error("Failed to save sections:", err);
      toast.error(err.message || "Failed to save section positions.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div>
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3 mb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Step 2: Personal info
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Select a post and arrange the section sequence for the application form.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
            <FormSelect
              label="Select Post"
              name="selectedPost"
              value={selectedPost}
              onChange={(e) => setSelectedPost(e.target.value)}
              required
            >
              <option value="">-- Select a Post --</option>
              {posts.map((post: any, index: number) => {
                const val = post.post_code !== undefined && post.post_code !== '' ? String(post.post_code) : (post.post_name || `post_${index}`);
                const label = post.post_name ? `${post.post_name}${post.total_vacancy ? ` (${post.total_vacancy} Vacancies)` : ''}` : `Post ${index + 1}`;
                return (
                  <option key={post.post_code || index} value={val}>
                    {label}
                  </option>
                );
              })}
            </FormSelect>
          </div>
        </div>

        {/* Section List with Drag & Drop */}
        <div>
          <div className="flex items-center justify-between mb-4">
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
                Click and drag anywhere on a section card to rearrange its order.
              </p>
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
            <div className="space-y-3">
              {sections.map((section, index) => {
                const isDragging = draggedIndex === index;
                const isOver = dragOverIndex === index;

                return (
                  <div
                    key={section.sec_id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnd={handleDragEnd}
                    className={`group relative flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-xl border cursor-grab active:cursor-grabbing select-none transition-all duration-200 ${
                      isDragging
                        ? 'opacity-40 border-blue-400 dark:border-blue-500 scale-[0.99] shadow-lg'
                        : isOver
                        ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md bg-blue-50/50 dark:bg-blue-950/20'
                        : 'border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 shadow-sm hover:shadow'
                    }`}
                  >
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

                    {/* Extreme Right Plus Icon */}
                    <div className="flex items-center pl-4">
                      <div
                        className="p-2 rounded-lg bg-slate-100 dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition-colors flex items-center justify-center"
                        title="Add/Configure Section"
                      >
                        <Plus className="w-5 h-5" />
                      </div>
                    </div>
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
    </div>
  );
};

export default Step2BasicInfoMapping;
