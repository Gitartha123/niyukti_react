import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Minus, FilePlus } from 'lucide-react';
import FormInput from '../../../../components/Forms/ForminputText';
import FormInputDate from '../../../../components/Forms/FormInputDate';
import FormTextarea from '../../../../components/Forms/ForminputTextarea';
import Button from '../../../../components/Button/Button';
import { isRequired, isMaxLength, isNumeric, isAlphaNumericChars, isAlphaNumericStrict } from '../../../../utils/validation';
import { saveStep1DraftApi, checkUniquenessApi } from '../../../../api/recruitmentApi';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../../redux/store';

interface PostDetail {
  post_code: string;
  post_name: string;
  total_vacancy: string;
  pay_band: string;
}

interface Step1Props {
  initialData?: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

const formatDateTimeInput = (d: any) => {
  if (!d) return '';
  if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(d)) {
    return d.slice(0, 16);
  }
  const dateObj = new Date(d);
  if (isNaN(dateObj.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}T${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}`;
};

const formatDateInput = (d: any) => {
  if (!d) return '';
  if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d)) {
    return d.slice(0, 10);
  }
  const dateObj = new Date(d);
  return isNaN(dateObj.getTime()) ? '' : dateObj.toISOString().split('T')[0];
};

const Step1BasicDetails: React.FC<Step1Props> = ({ initialData, onNext, onBack }) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const [formData, setFormData] = useState(() => {
    if (initialData?.formData) {
      return {
        ...initialData.formData,
        public_url: initialData.formData.public_url || `${window.location.origin}/recruitment/[Auto-generated]`,
        rec_date: formatDateInput(initialData.formData.rec_date),
        start_date: formatDateTimeInput(initialData.formData.start_date),
        end_date: formatDateTimeInput(initialData.formData.end_date),
      };
    }
    return {
      rid: '',
      public_url: `${window.location.origin}/recruitment/[Auto-generated]`,
      rec_number: '',
      rec_date: '',
      rec_details: '',
      public_url_userdefined: '',
      start_date: '',
      end_date: '',
    };
  });

  const [postDetails, setPostDetails] = useState<PostDetail[]>(initialData?.postDetails || [
    { post_code: '', post_name: '', total_vacancy: '', pay_band: '' }
  ]);

  const [isSaving, setIsSaving] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Real-time onBlur duplicate check
  const handleBlur = useCallback(async (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (!value || !value.trim()) return;

    const currentRecId = initialData?.rec_id || (formData.rec_id ? Number(formData.rec_id) : undefined);

    if (name === 'rec_number') {
      try {
        const check = await checkUniquenessApi({
          rec_number: value.trim(),
          current_rec_id: currentRecId,
        });
        if (!check.isUnique) {
          setErrors(prev => ({
            ...prev,
            rec_number: check.message || "Recruitment number already exists. Please choose a unique number."
          }));
        }
      } catch (err) {
        console.error("Error checking recruitment number uniqueness:", err);
      }
    } else if (name === 'public_url_userdefined') {
      try {
        const check = await checkUniquenessApi({
          public_url_userdefined: value.trim(),
          current_rec_id: currentRecId,
        });
        if (!check.isUnique) {
          setErrors(prev => ({
            ...prev,
            public_url_userdefined: check.message || "Custom URL is already taken. Please choose another."
          }));
        }
      } catch (err) {
        console.error("Error checking URL uniqueness:", err);
      }
    }
  }, [formData.rec_id, formData.public_url_userdefined, initialData?.rec_id]);

  // Sync state if initialData changes (e.g., when returning from Step 2)
  useEffect(() => {
    if (initialData?.formData) {
      setFormData({
        ...initialData.formData,
        public_url: initialData.formData.public_url || `${window.location.origin}/recruitment/[Auto-generated]`,
        rec_date: formatDateInput(initialData.formData.rec_date),
        start_date: formatDateTimeInput(initialData.formData.start_date),
        end_date: formatDateTimeInput(initialData.formData.end_date),
      });
    }
    if (initialData?.postDetails && initialData.postDetails.length > 0) {
      setPostDetails(initialData.postDetails);
    }
  }, [initialData]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'public_url_userdefined') {
      const suffix = value.trim() ? `/${value.trim()}` : (formData.rid ? `/${formData.rid}` : '/[Auto-generated]');
      setFormData((prev: any) => ({
        ...prev,
        [name]: value,
        public_url: `${window.location.origin}${suffix}`
      }));
    } else {
      setFormData((prev: any) => ({ ...prev, [name]: value }));
    }
    
    // On-change validation
    let error = "";
    if (name === 'rec_number') {
        if (!isRequired(value)) error = "Recruitment file/order no. is required";
        else if (!isMaxLength(value, 100)) error = "Max length is 100 characters";
        else if (!isAlphaNumericChars(value)) error = "Only alphanumeric characters and basic punctuation allowed";
    } else if (name === 'rec_date') {
        if (!isRequired(value)) error = "Order Date is required";
    } else if (name === 'rec_details') {
        if (!isRequired(value)) error = "Recruitment details are required";
        else if (!isMaxLength(value, 500)) error = "Max length is 500 characters";
        else if (!isAlphaNumericChars(value)) error = "Only alphanumeric characters and spaces allowed";
    } else if (name === 'public_url_userdefined') {
        if (!isRequired(value)) error = "URL suffix is required";
        else if (!isMaxLength(value, 100)) error = "Max length is 100 characters";
        else if (!isAlphaNumericStrict(value)) error = "Only alphanumeric characters allowed without spaces";
    } else if (name === 'start_date') {
        if (!isRequired(value)) error = "Start Date is required";
    } else if (name === 'end_date') {
        if (!isRequired(value)) error = "End Date is required";
        else if (new Date(value) < new Date(formData.start_date)) error = "End date must be after start date";
    }
    
    setErrors(prev => ({ ...prev, [name]: error }));
  }, [formData.rid, formData.start_date]);

  const handlePostDetailChange = useCallback((index: number, field: keyof PostDetail, value: string) => {
    setPostDetails(prevDetails => {
      const newDetails = [...prevDetails];
      newDetails[index] = { ...newDetails[index], [field]: value };
      return newDetails;
    });
    
    // On-change validation
    let error = "";
    const errorKey = `${field}_${index}`;
    if (field === 'post_name') {
       if (!isRequired(value)) error = "Post name is required";
       else if (!isMaxLength(value, 200)) error = "Max length is 200 characters";
    } else if (field === 'total_vacancy') {
       if (!isRequired(value)) error = "Total vacancy is required";
       else if (!isMaxLength(value, 50)) error = "Max length is 50 characters";
       else if (!isNumeric(value)) error = "Must be a valid number";
    } else if (field === 'pay_band') {
       if (!isRequired(value)) error = "Pay band is required";
       else if (!isMaxLength(value, 50)) error = "Max length is 50 characters";
    }
    
    setErrors(prev => ({ ...prev, [errorKey]: error }));
  }, []);

  const addPostDetail = useCallback(() => {
    setPostDetails(prev => [...prev, { post_code: '', post_name: '', total_vacancy: '', pay_band: '' }]);
  }, []);

  const removePostDetail = useCallback((index: number) => {
    setPostDetails(prev => {
      if (prev.length > 1) {
        return prev.filter((_, i) => i !== index);
      }
      return prev;
    });
  }, []);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!isRequired(formData.rec_number)) newErrors.rec_number = "Recruitment file/order no. is required";
    else if (!isMaxLength(formData.rec_number, 100)) newErrors.rec_number = "Max length is 100 characters";
    else if (!isAlphaNumericChars(formData.rec_number)) newErrors.rec_number = "Only alphanumeric characters and basic punctuation allowed";

    if (!isRequired(formData.rec_date)) newErrors.rec_date = "Order Date is required";

    if (!isRequired(formData.rec_details)) newErrors.rec_details = "Recruitment details are required";
    else if (!isMaxLength(formData.rec_details, 500)) newErrors.rec_details = "Max length is 500 characters";
    else if (!isAlphaNumericChars(formData.rec_details)) newErrors.rec_details = "Only alphanumeric characters and spaces allowed";

    if (!isRequired(formData.public_url_userdefined)) newErrors.public_url_userdefined = "URL suffix is required";
    else if (!isMaxLength(formData.public_url_userdefined, 100)) newErrors.public_url_userdefined = "Max length is 100 characters";
    else if (!isAlphaNumericStrict(formData.public_url_userdefined)) newErrors.public_url_userdefined = "Only alphanumeric characters allowed without spaces";

    if (!isRequired(formData.start_date)) newErrors.start_date = "Start Date is required";
    
    if (!isRequired(formData.end_date)) newErrors.end_date = "End Date is required";
    else if (new Date(formData.end_date) < new Date(formData.start_date)) newErrors.end_date = "End date must be after start date";

    postDetails.forEach((post, index) => {
       if (!isRequired(post.post_name)) newErrors[`post_name_${index}`] = "Post name is required";
       else if (!isMaxLength(post.post_name, 200)) newErrors[`post_name_${index}`] = "Max length is 200 characters";

       if (!isRequired(post.total_vacancy)) newErrors[`total_vacancy_${index}`] = "Total vacancy is required";
       else if (!isMaxLength(post.total_vacancy, 50)) newErrors[`total_vacancy_${index}`] = "Max length is 50 characters";
       else if (!isNumeric(post.total_vacancy)) newErrors[`total_vacancy_${index}`] = "Must be a valid number";

       if (!isRequired(post.pay_band)) newErrors[`pay_band_${index}`] = "Pay band is required";
       else if (!isMaxLength(post.pay_band, 50)) newErrors[`pay_band_${index}`] = "Max length is 50 characters";
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    try {
      setIsSaving(true);
      setApiError(null);

      // Pre-check duplicate in frontend before submitting
      const currentRecId = initialData?.rec_id || (formData.rec_id ? Number(formData.rec_id) : undefined);
      const uniquenessCheck = await checkUniquenessApi({
        rec_number: formData.rec_number.trim(),
        public_url_userdefined: formData.public_url_userdefined?.trim() || undefined,
        current_rec_id: currentRecId,
      });

      if (!uniquenessCheck.isUnique) {
        const errMsg = uniquenessCheck.message || "Duplicate entry detected. Please provide unique values.";
        if (uniquenessCheck.field === 'rec_number') {
          setErrors(prev => ({ ...prev, rec_number: errMsg }));
        } else if (uniquenessCheck.field === 'public_url_userdefined') {
          setErrors(prev => ({ ...prev, public_url_userdefined: errMsg }));
        }
        setApiError(errMsg);
        setIsSaving(false);
        return;
      }

      const res = await saveStep1DraftApi({
        office_id: user?.office_id,
        rec_id: initialData?.rec_id || (formData.rec_id ? Number(formData.rec_id) : undefined),
        rec_number: formData.rec_number,
        rec_date: formData.rec_date,
        rec_details: formData.rec_details,
        public_url_userdefined: formData.public_url_userdefined,
        start_date: formData.start_date,
        end_date: formData.end_date,
        postDetails: postDetails.map((p) => ({
          post_code: p.post_code ? Number(p.post_code) : undefined,
          post_name: p.post_name,
          total_vacancy: p.total_vacancy,
          pay_band: p.pay_band,
        })),
      });

      if (res && res.rec_id) {
        const updatedFormData = {
          ...formData,
          rec_id: res.rec_id,
          rid: res.rid || formData.rid,
          public_url: `${window.location.origin}${res.public_url_generated || '/' + res.rid}`,
        };

        const updatedPosts: PostDetail[] =
          res.postDetails && res.postDetails.length > 0
            ? res.postDetails.map((p) => ({
                post_code: String(p.post_code || ''),
                post_name: p.post_name,
                total_vacancy: String(p.total_vacancy),
                pay_band: p.pay_band,
              }))
            : postDetails;

        setFormData(updatedFormData);
        setPostDetails(updatedPosts);

        onNext({
          rec_id: res.rec_id,
          rid: res.rid,
          formData: updatedFormData,
          postDetails: updatedPosts,
        });
      }
    } catch (err: any) {
      console.error("Failed to save Step 1 draft:", err);
      const errMsg = err?.response?.data?.message || err?.message || "Failed to save draft. Please try again.";
      setApiError(errMsg);
      if (err?.response?.data?.field === 'rec_number') {
        setErrors(prev => ({ ...prev, rec_number: errMsg }));
      } else if (err?.response?.data?.field === 'public_url_userdefined') {
        setErrors(prev => ({ ...prev, public_url_userdefined: errMsg }));
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        {apiError && (
          <div className="p-4 text-sm text-red-700 bg-red-100 border border-red-200 rounded-lg dark:bg-red-900/30 dark:border-red-800 dark:text-red-400">
            {apiError}
          </div>
        )}
        
        {/* Basic Information Header */}
        <div>
          <div className="border-b border-slate-200 dark:border-slate-700 pb-3 mb-6">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <FilePlus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Step 1: Recruitment details
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Enter basic recruitment advertisement details, file numbers, application dates, and post vacancies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="URL for Candidate"
              name="public_url"
              value={formData.public_url || `${window.location.origin}/recruitment/[Auto-generated]`}
              onChange={handleInputChange}
              disabled
            />
            <FormInput
              label="Recruitment File/Order No."
              name="rec_number"
              value={formData.rec_number}
              onChange={handleInputChange}
              onBlur={handleBlur}
              error={errors.rec_number}
              required
            />
            <FormInputDate
              label="Order Date"
              name="rec_date"
              type="date"
              value={formData.rec_date}
              onChange={handleInputChange}
              error={errors.rec_date}
              required
            />
          </div>
          
          <div className="mt-6">
            <FormTextarea
              label="Vacancy Details"
              name="rec_details"
              value={formData.rec_details}
              onChange={handleInputChange}
              error={errors.rec_details}
              required
              rows={4}
            />
          </div>

          <div className="mt-6">
            <div className="flex flex-col space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                URL Configuration
              </label>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-3 rounded-lg border border-slate-300 dark:border-slate-700 h-full whitespace-nowrap">
                  {window.location.origin}/
                </span>
                <div className="flex-1">
                  <FormInput
                    name="public_url_userdefined"
                    value={formData.public_url_userdefined}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    error={errors.public_url_userdefined}
                    placeholder="Enter URL suffix..."
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Date Timeline Section */}
        <div>
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">
            Timeline Configuration
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInputDate
              label="Start Date & Time"
              name="start_date"
              type="datetime-local"
              value={formData.start_date}
              onChange={handleInputChange}
              error={errors.start_date}
              required
            />
            <FormInputDate
              label="End Date & Time"
              name="end_date"
              type="datetime-local"
              value={formData.end_date}
              onChange={handleInputChange}
              error={errors.end_date}
              required
            />
          </div>
        </div>

        {/* Post Details Section */}
        <div>
          <div className="flex items-center justify-between mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-white">
              Post Details
            </h3>
          </div>
          
          <div className="space-y-4">
            {postDetails.map((post, index) => (
              <div key={index} className="flex flex-col md:flex-row items-end gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700">
                <div className="w-full md:w-1/3">
                  <FormInput
                    label={index === 0 ? "Post Name" : undefined}
                    name={`post_name_${index}`}
                    value={post.post_name}
                    onChange={(e) => handlePostDetailChange(index, 'post_name', e.target.value)}
                    error={errors[`post_name_${index}`]}
                    placeholder="Enter Post Name"
                    required
                  />
                </div>
                <div className="w-full md:w-1/4">
                  <FormInput
                    label={index === 0 ? "Total Vacancy" : undefined}
                    name={`total_vacancy_${index}`}
                    type="number"
                    value={post.total_vacancy}
                    onChange={(e) => handlePostDetailChange(index, 'total_vacancy', e.target.value)}
                    error={errors[`total_vacancy_${index}`]}
                    placeholder="E.g. 10"
                    required
                  />
                </div>
                <div className="w-full md:w-1/3">
                  <FormInput
                    label={index === 0 ? "Pay Band" : undefined}
                    name={`pay_band_${index}`}
                    value={post.pay_band}
                    onChange={(e) => handlePostDetailChange(index, 'pay_band', e.target.value)}
                    error={errors[`pay_band_${index}`]}
                    placeholder="E.g. PB-2"
                    required
                  />
                </div>
                <div className="flex-shrink-0 pb-1">
                  {index === 0 ? (
                    <button
                      type="button"
                      onClick={addPostDetail}
                      className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
                      title="Add Post"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => removePostDetail(index)}
                      className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors"
                      title="Remove Post"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Actions */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-4">
          <Button type="button" onClick={onBack} className="px-8 bg-slate-600 hover:bg-slate-700 text-white dark:bg-slate-700 dark:hover:bg-slate-600">
            Back
          </Button>
          <Button
            type="submit"
            disabled={isSaving}
            className="px-8 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? "Saving Draft..." : "Save & Proceed to Step 2"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Step1BasicDetails;
