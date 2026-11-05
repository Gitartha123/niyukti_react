import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Button from '../../../../components/Button/Button';
import FormSelect from '../../../../components/Forms/ForminputSelect';
import {
  getAgeCutoffDateApi,
  updateAgeCutoffDateApi,
  getConfiguredPostsStep7Api,
  finalizeStep7Api
} from '../../../../api/recruitmentApi';
import {
  CalendarClock,
  Loader2,
  AlertCircle,
  Info
} from 'lucide-react';
import { toast } from 'react-toastify';

interface Step7Props {
  step1Data?: any;
  initialData?: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

const Step7AgeCutoffDate: React.FC<Step7Props> = ({ step1Data, initialData, onNext, onBack }) => {
  const [selectedPost, setSelectedPost] = useState<string>(initialData?.selectedPost || '');
  const [cdate, setCdate] = useState<string>('');
  const [enabled, setEnabled] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Map of configured post_codes for Step 7
  const [configuredPosts, setConfiguredPosts] = useState<Record<string, boolean>>(initialData?.configuredPosts || {});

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

  // Load which posts have already been configured for Step 7 on mount
  useEffect(() => {
    if (!recId) return;
    const numericRecId = Number(recId);
    if (isNaN(numericRecId) || numericRecId <= 0) return;

    getConfiguredPostsStep7Api(numericRecId)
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
        console.warn('Could not load Step 7 configured posts status:', err);
      });
  }, [recId]);

  // Fetch age cut-off date configuration for selected post
  const fetchAgeCutoffDate = useCallback(async (pCodeStr: string) => {
    const pCode = Number(pCodeStr);
    if (isNaN(pCode) || pCode <= 0) return;

    setLoading(true);
    setError(null);
    try {
      const numericRecId = recId ? Number(recId) : undefined;
      const res = await getAgeCutoffDateApi(pCode, numericRecId);
      if (res && res.data) {
        setCdate(res.data.cdate || '');
        setEnabled(res.data.enabled !== undefined ? res.data.enabled : Boolean(res.data.cdate));
      }
    } catch (err: any) {
      console.error("Failed to fetch age cut-off date:", err);
      setError(err?.message || "Failed to load age cut-off date.");
    } finally {
      setLoading(false);
    }
  }, [recId]);

  useEffect(() => {
    if (selectedPost) {
      fetchAgeCutoffDate(selectedPost);
    }
  }, [selectedPost, fetchAgeCutoffDate]);

  // Outer single submit button handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPost) {
      toast.error("Please select a post to configure.");
      return;
    }

    const pCode = Number(selectedPost);
    if (isNaN(pCode) || pCode <= 0) {
      toast.error("Invalid post selected.");
      return;
    }

    if (enabled && !cdate) {
      toast.error("Please select a valid Age Cut-off Reference Date.");
      return;
    }

    setSaving(true);
    try {
      const numericRecId = recId ? Number(recId) : undefined;
      await updateAgeCutoffDateApi({
        rec_id: numericRecId,
        post_code: pCode,
        cdate: enabled ? cdate : '',
        enabled: enabled ? 1 : 0
      });

      // Mark current post as configured
      const updatedConfigured = { ...configuredPosts, [selectedPost]: true };
      setConfiguredPosts(updatedConfigured);

      // Check if all posts from Step 1 are configured
      if (posts.length > 0) {
        const unconfiguredPosts = posts.filter((post: any, idx: number) => {
          const val = post.post_code !== undefined && post.post_code !== '' 
            ? String(post.post_code) 
            : (post.post_name || `post_${idx}`);
          return !updatedConfigured[val];
        });

        if (unconfiguredPosts.length > 0) {
          const firstUnconfigured = unconfiguredPosts[0];
          const firstUnconfCode = firstUnconfigured.post_code !== undefined && firstUnconfigured.post_code !== '' 
            ? String(firstUnconfigured.post_code) 
            : firstUnconfigured.post_name;

          const toastId = `step7_unconf_${Date.now()}`;
          toast.info(
            () => (
              <div className="flex flex-col gap-2 p-1">
                <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
                  Age cut-off date saved for current post!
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

      // All posts configured — finalize Step 7 and advance to Step 8
      if (recId) {
        try {
          await finalizeStep7Api(Number(recId));
        } catch (finalizeErr: any) {
          console.warn("Could not finalize step 7:", finalizeErr);
        }
      }

      toast.success("Age cut-off date configured for all posts successfully!");
      onNext({
        rec_id: recId,
        configuredPosts: updatedConfigured,
      });
    } catch (err: any) {
      console.error("Failed to save age cut-off date:", err);
      toast.error(err?.message || "Failed to save age cut-off date.");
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
                <CalendarClock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Step 7: Age Cut-off Date Configuration
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Configure age cut-off date reference for candidate age eligibility calculation.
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

          {/* Guidelines Banner (clean user guidelines without code snippets) */}
          <div className="p-4 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-xl flex items-start gap-3 text-sm text-blue-800 dark:text-blue-300 mb-6">
            <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="font-semibold mb-1">Configuration Guidelines:</p>
              <ul className="list-disc list-inside space-y-1 text-xs text-blue-700 dark:text-blue-300">
                <li>Toggle <strong>"Include Age Cut-off Date Reference"</strong> to enable or disable cut-off date calculation for the selected post.</li>
                <li>Specify the exact reference date (<code className="bg-blue-100 dark:bg-blue-900/60 px-1 py-0.5 rounded font-mono text-[11px]">YYYY-MM-DD</code>) as of which candidate age eligibility is evaluated.</li>
              </ul>
            </div>
          </div>

          {/* Configuration Card for Selected Post */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 md:p-6 space-y-6 shadow-sm">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 text-blue-600 animate-spin mr-3" />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading age cut-off date configuration...</span>
              </div>
            ) : error ? (
              <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-center gap-3 text-red-700 dark:text-red-400">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            ) : (
              <div className="space-y-6 max-w-2xl">
                {/* Enable / Disable Toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg">
                  <div>
                    <h5 className="text-sm font-bold text-slate-800 dark:text-white">Include Age Cut-off Date Reference</h5>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Enable this option if age criteria for candidates applying to this post is calculated as of a fixed reference date.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={(e) => setEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {/* Date Input Field */}
                <div className={`transition-opacity duration-200 ${enabled ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Age Cut-off Reference Date <span className="text-red-500">*</span>
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <input
                      type="date"
                      value={cdate}
                      onChange={(e) => setCdate(e.target.value)}
                      disabled={!enabled}
                      className="w-full px-3.5 py-2.5 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-lg text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100 dark:disabled:bg-slate-900"
                    />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-slate-400" />
                    Format: YYYY-MM-DD. Candidate age will be verified as of 11:59 PM on this date.
                  </p>
                </div>
              </div>
            )}
          </div>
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
              'Save & Proceed to Step 8'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Step7AgeCutoffDate;
