import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Button from '../../../../components/Button/Button';
import FormSelect from '../../../../components/Forms/ForminputSelect';
import {
  getAcknowledgementPageApi,
  updateAcknowledgementPageApi,
  getConfiguredPostsStep9Api,
  finalizeStep9Api,
  getRecruitmentDraftApi
} from '../../../../api/recruitmentApi';
import type { AcknowledgementPageData } from '../../../../api/recruitmentApi';
import {
  FileCheck,
  Loader2,
  AlertCircle,
  Info,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Palette,
  Undo2,
  Redo2,
  Copy,
  Clipboard,
  RotateCcw
} from 'lucide-react';
import { toast } from 'react-toastify';

interface Step9Props {
  step1Data?: any;
  initialData?: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

const Step9Acknowledgement: React.FC<Step9Props> = ({ step1Data, initialData, onNext, onBack }) => {
  const [selectedPost, setSelectedPost] = useState<string>(initialData?.selectedPost || '');
  const [postsList, setPostsList] = useState<any[]>(step1Data?.postDetails || []);
  const [ackData, setAckData] = useState<AcknowledgementPageData | null>(null);
  const [editorContent, setEditorContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const [configuredPosts, setConfiguredPosts] = useState<Record<string, boolean>>(initialData?.configuredPosts || {});

  const recId = step1Data?.rec_id || initialData?.rec_id || (new URLSearchParams(window.location.search)).get('recId');

  // 1. Ensure postsList is populated even on direct refresh
  useEffect(() => {
    if (step1Data?.postDetails && step1Data.postDetails.length > 0) {
      setPostsList(step1Data.postDetails);
    } else if (recId) {
      const numericRecId = Number(recId);
      if (!isNaN(numericRecId) && numericRecId > 0) {
        getRecruitmentDraftApi(numericRecId)
          .then((res) => {
            if (res?.data?.postDetails && res.data.postDetails.length > 0) {
              const formatted = res.data.postDetails.map((p: any) => ({
                post_code: String(p.post_code || ''),
                post_name: p.post_name || '',
                total_vacancy: String(p.total_vacancy || ''),
                pay_band: p.pay_band || '',
              }));
              setPostsList(formatted);
            }
          })
          .catch((err) => console.warn('Could not fetch draft posts in Step 9:', err));
      }
    }
  }, [step1Data, recId]);

  // 2. Set default selected post when postsList is available
  useEffect(() => {
    if (initialData?.selectedPost) {
      setSelectedPost(initialData.selectedPost);
    } else if (postsList.length > 0 && !selectedPost) {
      const defaultCode = postsList[0].post_code !== undefined && postsList[0].post_code !== '' 
        ? String(postsList[0].post_code) 
        : postsList[0].post_name;
      setSelectedPost(defaultCode);
    }
  }, [initialData, postsList, selectedPost]);

  // 3. Post select options with checkmarks
  const postOptions = useMemo(() => {
    return postsList.map((post: any, index: number) => {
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
  }, [postsList, configuredPosts]);

  // 4. Load configured posts status for Step 9 on mount
  useEffect(() => {
    if (!recId) return;
    const numericRecId = Number(recId);
    if (isNaN(numericRecId) || numericRecId <= 0) return;

    getConfiguredPostsStep9Api(numericRecId)
      .then((res) => {
        if (res?.configuredPostCodes?.length > 0) {
          const map: Record<string, boolean> = {};
          res.configuredPostCodes.forEach((code: number) => {
            map[String(code)] = true;
          });
          setConfiguredPosts((prev) => ({ ...map, ...prev }));
        }
      })
      .catch((err) => {
        console.warn('Could not load Step 9 configured posts status:', err);
      });
  }, [recId]);

  // Format date helper
  const formatDisplayDate = (d?: any): string => {
    if (!d) return '';
    if (typeof d === 'string') {
      if (d.includes('T')) return d.split('T')[0];
      return d.slice(0, 10);
    }
    if (d instanceof Date && !isNaN(d.getTime())) {
      return d.toISOString().split('T')[0];
    }
    return String(d);
  };

  // Helper to check for legacy or outdated custom_ack (e.g. contains pe_pin, pe_ps, cand_id, pe_locality, age on cut-off, emojis, or Fee Structure / Category)
  const isOutdatedAck = (html: string) => {
    if (!html) return true;
    const lower = html.toLowerCase();
    return lower.includes('fee structure') ||
      lower.includes('pe_pin') ||
      lower.includes('pe_ps') ||
      lower.includes('cand_id') ||
      lower.includes('pe locality') ||
      lower.includes('pe_locality') ||
      lower.includes('age on cut-off') ||
      html.includes('\uD83D\uDCF7') ||
      /[\uD800-\uDBFF][\uDC00-\uDFFF]/.test(html) ||
      !html.includes('table-layout: fixed');
  };

  // Helper to check if a saved acknowledgement slip is fully in sync with current post qualifications & documents
  const isAckInSyncWithPost = (html: string, post: any): boolean => {
    if (!html || !post) return false;

    // 1. Check if HTML contains the post identifier
    const pCode = post.post_code ? String(post.post_code) : '';
    const postCodeTag = `Post #${pCode}`;
    const postName = post.post_name ? String(post.post_name).trim().toLowerCase() : '';
    const lowerHtml = html.toLowerCase();
    const matchesPost = Boolean(
      (pCode && html.includes(postCodeTag)) ||
      (postName && lowerHtml.includes(postName))
    );
    if (!matchesPost) return false;

    // 2. Check qualification row counts and tokens
    const currentQuals: any[] = (post.qualifications || []).filter(
      (q: any) => q.enabled !== false && (q.q_name || q.fieldlabel)
    );
    const qualTokenIndexes = new Set(
      Array.from(html.matchAll(/\{\{QUAL_(\d+)_STREAM\}\}/g), (m) => Number(m[1]))
    );
    if (qualTokenIndexes.size !== currentQuals.length) {
      return false;
    }

    // 3. Check document row counts and tokens (excluding photo & signature)
    const currentDocs: any[] = (post.documents || []).filter(
      (d: any) =>
        d.enabled !== false &&
        !['photo', 'signature'].includes((d.docname || '').toLowerCase())
    );
    const docTokenIndexes = new Set(
      Array.from(html.matchAll(/\{\{DOC_(\d+)_STATUS\}\}/g), (m) => Number(m[1]))
    );
    if (docTokenIndexes.size !== currentDocs.length) {
      return false;
    }

    // 4. Verify each enabled qualification's title is present in the qualifications table
    for (const q of currentQuals) {
      const qTitle = (q.fieldlabel || q.q_displayname || q.q_name || '').trim().toLowerCase();
      if (qTitle && !lowerHtml.includes(qTitle)) {
        return false;
      }
    }

    // 5. Verify each enabled document's title is present in the documents table
    for (const d of currentDocs) {
      const dTitle = (d.doc_display || d.docdisplay || d.docname || '').trim().toLowerCase();
      if (dTitle && !lowerHtml.includes(dTitle)) {
        return false;
      }
    }

    return true;
  };

  // Helper to generate formal Government Acknowledgement Receipt HTML with candidate fields in tabular format
  const generateFormalAcknowledgementSlip = useCallback((data: AcknowledgementPageData | null, postObj: any): string => {
    // Readonly parameter badge style
    const varStyle = 'contenteditable="false" data-dynamic-param="true" style="border-bottom: 1.5px dashed #0284c7; background-color: #f1f5f9; padding: 0 4px; border-radius: 3px; display: inline-block; cursor: not-allowed; color: #0f172a;" title="Recruitment parameter (non-editable)"';
    const varStyleBlue = 'contenteditable="false" data-dynamic-param="true" style="border-bottom: 1.5px dashed #0284c7; background-color: #f1f5f9; padding: 0 4px; border-radius: 3px; display: inline-block; cursor: not-allowed; color: #0284c7;" title="Recruitment parameter (non-editable)"';
    const tokenBadge = (tok: string) => `<span contenteditable="false" data-dynamic-param="true" style="font-family: monospace; font-size: 10px; color: #0369a1; background-color: #f0f9ff; padding: 1px 3px; border: 1px dashed #bae6fd; border-radius: 3px; display: inline-block; cursor: not-allowed; user-select: all; word-break: break-all; max-width: 100%; box-sizing: border-box; vertical-align: middle;" title="Candidate input parameter {{${tok}}} (auto-populated upon submission)">{{${tok}}}</span>`;

    const stateName = data?.state_name || 'GOVERNMENT OF ASSAM';
    const departmentName = data?.department || (data?.office_name ? `Department of ${data.office_name.replace(/Office\b/gi, '').trim()}` : 'Department of Personnel');
    const officeName = data?.office_name || 'Office of the Recruitment Authority';
    const officeAddress = data?.office_address || '';
    const district = data?.district || '';
    const recNo = data?.rec_number || step1Data?.formData?.rec_number || step1Data?.rec_number || 'N/A';
    const postName = data?.selected_post?.post_name || postObj?.post_name || 'Post Applied';
    const postCode = data?.selected_post?.post_code || postObj?.post_code || '1';
    const totalVacancy = data?.selected_post?.total_vacancy || postObj?.total_vacancy || 'N/A';
    const payBand = data?.selected_post?.pay_band || postObj?.pay_band || 'Standard Govt Pay Scale';
    const fromDate = data?.from_date || formatDisplayDate(step1Data?.formData?.start_date || step1Data?.start_date) || 'Opening Date';
    const recDateStr = data?.rec_date || fromDate;

    // Helper to transform technical field names (like pe_pin, pe_ps, cand_id, pe_locality) into actual human-readable English words
    const formatCustomField = (raw: string): { label: string; token: string; skip: boolean } => {
      if (!raw) return { label: '', token: '', skip: true };
      const clean = String(raw).trim().replace(/:\s*$/, '');
      const lower = clean.toLowerCase();
      const stripped = lower.replace(/[:\s_.-]+/g, '');

      // Skip fields already captured in Section 1 or Section 2 core personal details
      const skipNames = [
        'cand_id', 'candidate_id', 'candidateid', 'candid', 'reg_no', 'regno', 'reg_num', 'reg_number',
        'registration_no', 'app_no', 'application_no', 'appid', 'name', 'cand_name', 'candidate_name',
        'father', 'father_name', 'mother', 'mother_name', 'dob', 'date_of_birth', 'birth_date',
        'gender', 'category', 'social_category', 'caste', 'mobile', 'mobile_no', 'mobile_number',
        'phone', 'phone_no', 'email', 'email_id', 'aadhaar', 'aadhaar_no', 'photo', 'signature',
        'address', 'perm_address', 'permanent_address', 'corr_address', 'communication_address',
        'age', 'calculated_age', 'age_on_cutoff', 'age_on_cut_off'
      ];

      if (skipNames.includes(lower) || skipNames.includes(stripped)) {
        return { label: '', token: '', skip: true };
      }

      // Check specifically for locality (pe_locality, pe locality, pelocality, locality, etc.)
      if (
        stripped === 'pelocality' ||
        stripped === 'locality' ||
        stripped === 'peloc' ||
        lower === 'pe_locality' ||
        lower === 'pe locality' ||
        lower === 'locality'
      ) {
        return { label: 'Locality', token: 'LOCALITY', skip: false };
      }

      // Dictionary of technical recruitment field abbreviations mapped to actual words
      const fieldDict: Record<string, { label: string; token: string }> = {
        pe_locality: { label: 'Locality', token: 'LOCALITY' },
        'pe locality': { label: 'Locality', token: 'LOCALITY' },
        pe_loc: { label: 'Locality', token: 'LOCALITY' },
        'pe loc': { label: 'Locality', token: 'LOCALITY' },
        pelocality: { label: 'Locality', token: 'LOCALITY' },
        locality: { label: 'Locality', token: 'LOCALITY' },
        c_locality: { label: 'Correspondence Locality', token: 'CORRESPONDENCE_LOCALITY' },
        pe_pin: { label: 'Permanent PIN Code', token: 'PERMANENT_PIN_CODE' },
        pe_ps: { label: 'Permanent Police Station', token: 'PERMANENT_POLICE_STATION' },
        pe_po: { label: 'Permanent Post Office', token: 'PERMANENT_POST_OFFICE' },
        pe_dist: { label: 'Permanent District', token: 'PERMANENT_DISTRICT' },
        pe_state: { label: 'Permanent State', token: 'PERMANENT_STATE' },
        pe_vill: { label: 'Permanent Village / Town', token: 'PERMANENT_VILLAGE' },
        pe_house: { label: 'Permanent House / Flat No.', token: 'PERMANENT_HOUSE_NO' },
        pe_house_no: { label: 'Permanent House / Flat No.', token: 'PERMANENT_HOUSE_NO' },
        pe_street: { label: 'Permanent Street / Landmark', token: 'PERMANENT_STREET' },

        c_pin: { label: 'Correspondence PIN Code', token: 'CORRESPONDENCE_PIN_CODE' },
        c_ps: { label: 'Correspondence Police Station', token: 'CORRESPONDENCE_POLICE_STATION' },
        c_po: { label: 'Correspondence Post Office', token: 'CORRESPONDENCE_POST_OFFICE' },
        c_dist: { label: 'Correspondence District', token: 'CORRESPONDENCE_DISTRICT' },
        c_state: { label: 'Correspondence State', token: 'CORRESPONDENCE_STATE' },
        c_vill: { label: 'Correspondence Village / Town', token: 'CORRESPONDENCE_VILLAGE' },
        c_house: { label: 'Correspondence House / Flat No.', token: 'CORRESPONDENCE_HOUSE_NO' },
        c_house_no: { label: 'Correspondence House / Flat No.', token: 'CORRESPONDENCE_HOUSE_NO' },
        c_street: { label: 'Correspondence Street / Landmark', token: 'CORRESPONDENCE_STREET' },

        pin: { label: 'PIN Code', token: 'PIN_CODE' },
        pincode: { label: 'PIN Code', token: 'PIN_CODE' },
        ps: { label: 'Police Station', token: 'POLICE_STATION' },
        po: { label: 'Post Office', token: 'POST_OFFICE' },
        dist: { label: 'District', token: 'DISTRICT' },
        district: { label: 'District', token: 'DISTRICT' },
        state: { label: 'State', token: 'STATE' },

        alt_mobile: { label: 'Alternate Mobile No.', token: 'ALT_MOBILE_NUMBER' },
        alt_phone: { label: 'Alternate Phone No.', token: 'ALT_PHONE_NUMBER' },
        marital_status: { label: 'Marital Status', token: 'MARITAL_STATUS' },
        marital: { label: 'Marital Status', token: 'MARITAL_STATUS' },
        nationality: { label: 'Nationality', token: 'NATIONALITY' },
        religion: { label: 'Religion', token: 'RELIGION' },
        emp_reg_no: { label: 'Employment Exchange Reg. No.', token: 'EMPLOYMENT_REG_NO' },
        emp_reg: { label: 'Employment Exchange Reg. No.', token: 'EMPLOYMENT_REG_NO' },
        id_proof_type: { label: 'Identity Proof Type', token: 'ID_PROOF_TYPE' },
        id_proof_no: { label: 'Identity Proof Number', token: 'ID_PROOF_NO' },
        pwd: { label: 'Person with Benchmark Disability (PwBD)', token: 'PWBD_STATUS' },
        pwd_type: { label: 'Disability Category / Type', token: 'PWBD_TYPE' },
        pwd_percent: { label: 'Disability Percentage', token: 'PWBD_PERCENTAGE' },
        ex_serviceman: { label: 'Ex-Serviceman Status', token: 'EX_SERVICEMAN_STATUS' },
        service_duration: { label: 'Defence Service Duration', token: 'SERVICE_DURATION' },
        domicile: { label: 'Domicile Status', token: 'DOMICILE_STATUS' }
      };

      if (fieldDict[lower]) {
        return { label: fieldDict[lower].label, token: fieldDict[lower].token, skip: false };
      }

      // Convert underscores / hyphens / camelCase to actual title words
      let readable = clean
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_\-]+/g, ' ')
        .trim();

      const words = readable
        .split(/\s+/)
        .map(w => {
          const l = w.toLowerCase();
          if (l === 'no' || l === 'num') return 'No.';
          if (l === 'id') return 'ID';
          if (l === 'pin') return 'PIN Code';
          if (l === 'ps') return 'Police Station';
          if (l === 'po') return 'Post Office';
          if (l === 'dob') return 'Date of Birth';
          return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
        })
        .join(' ');

      if (words.toLowerCase() === 'pe locality' || words.toLowerCase() === 'pe locality:') {
        return { label: 'Locality', token: 'LOCALITY', skip: false };
      }

      const token = words.toUpperCase().replace(/[^A-Z0-9]/g, '_');
      return { label: words, token, skip: false };
    };

    // 1. Step 2 Custom Form Fields (beyond standard core particulars)
    const rawMappedFields: any[] = (data?.selected_post?.form_fields && data.selected_post.form_fields.length > 0)
      ? data.selected_post.form_fields
      : [];

    const formattedExtraFields: Array<{ label: string; token: string }> = [];
    rawMappedFields.forEach((fieldItem: any) => {
      const rawName = typeof fieldItem === 'string' ? fieldItem : (fieldItem?.fieldlabel || fieldItem?.fieldname || '');
      const parsed = formatCustomField(rawName);
      if (!parsed.skip && parsed.label) {
        formattedExtraFields.push({ label: parsed.label, token: parsed.token });
      }
    });

    let extraRowsHtml = '';
    for (let i = 0; i < formattedExtraFields.length; i += 2) {
      const f1 = formattedExtraFields[i];
      const f2 = formattedExtraFields[i + 1];

      if (f2) {
        extraRowsHtml += `
          <tr>
            <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">${f1.label}:</td>
            <td style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge(f1.token)}</td>
            <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">${f2.label}:</td>
            <td colspan="2" style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge(f2.token)}</td>
          </tr>
        `;
      } else {
        extraRowsHtml += `
          <tr>
            <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">${f1.label}:</td>
            <td colspan="4" style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge(f1.token)}</td>
          </tr>
        `;
      }
    }

    // 2. Step 3 Qualifications Table Rows (ONLY qualifications mapped/selected for this specific post)
    const rawQuals: any[] = (data?.selected_post?.qualifications && Array.isArray(data.selected_post.qualifications))
      ? data.selected_post.qualifications
      : (postObj?.qualifications && Array.isArray(postObj.qualifications) ? postObj.qualifications : []);

    const quals = rawQuals.filter((q: any) => q.enabled !== false && (q.q_name || q.fieldlabel));

    let qualsTableRows = '';
    if (quals.length > 0) {
      qualsTableRows = quals.map((q: any, idx: number) => {
        const title = q.fieldlabel || q.q_displayname || q.q_name || `Qualification ${idx + 1}`;
        const req = q.mendatory ? 'Mandatory' : 'Desirable';
        return `
          <tr>
            <td style="padding: 5px 3px; border: 1px solid #cbd5e1; text-align: center; color: #64748b; font-size: 11px;">${idx + 1}</td>
            <td style="padding: 5px 6px; border: 1px solid #cbd5e1; font-weight: 600; color: #0f172a; font-size: 11px; word-break: break-word;">${title} <span style="font-size: 9.5px; color: ${q.mendatory ? '#dc2626' : '#0284c7'}; font-weight: 600;">(${req})</span></td>
            <td style="padding: 5px 4px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge(`QUAL_${idx + 1}_STREAM`)}</td>
            <td style="padding: 5px 4px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge(`QUAL_${idx + 1}_BOARD`)}</td>
            <td style="padding: 5px 3px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge(`QUAL_${idx + 1}_YEAR`)}</td>
            <td style="padding: 5px 3px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge(`QUAL_${idx + 1}_ROLL`)}</td>
            <td style="padding: 5px 3px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge(`QUAL_${idx + 1}_MARKS`)}</td>
            <td style="padding: 5px 3px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge(`QUAL_${idx + 1}_PERCENT`)}</td>
          </tr>
        `;
      }).join('');
    } else {
      qualsTableRows = `
        <tr>
          <td colspan="8" style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center; color: #64748b; font-size: 11px;">
            No specific educational qualification criteria configured for this post. Any applicant academic records will populate here.
          </td>
        </tr>
      `;
    }

    // 3. Step 5 Work Experience Rows
    const hasExp = Boolean(data?.selected_post?.experience?.experience);
    let expTableContent = '';
    if (hasExp) {
      expTableContent = `
        <tr>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; color: #64748b;">1</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1;">${tokenBadge('EXP_1_EMPLOYER')}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1;">${tokenBadge('EXP_1_DESIGNATION')}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge('EXP_1_FROM_DATE')}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge('EXP_1_TO_DATE')}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge('EXP_1_DURATION')}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1;">${tokenBadge('EXP_1_DUTIES')}</td>
        </tr>
        <tr>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; color: #64748b;">2</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1;">${tokenBadge('EXP_2_EMPLOYER')}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1;">${tokenBadge('EXP_2_DESIGNATION')}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge('EXP_2_FROM_DATE')}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge('EXP_2_TO_DATE')}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center;">${tokenBadge('EXP_2_DURATION')}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1;">${tokenBadge('EXP_2_DUTIES')}</td>
        </tr>
      `;
    } else {
      expTableContent = `
        <tr>
          <td colspan="7" style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center; color: #64748b;">
            Prior work experience is not mandatory for this post. Any applicant-provided experience will populate here automatically.
          </td>
        </tr>
      `;
    }

    // 4. Step 4 Documents List (ONLY documents mapped/selected for this specific post)
    const rawDocs: any[] = (data?.selected_post?.documents && Array.isArray(data.selected_post.documents))
      ? data.selected_post.documents
      : (postObj?.documents && Array.isArray(postObj.documents) ? postObj.documents : []);

    const mappedDocs = rawDocs.filter((d: any) => d.enabled !== false && (d.docname || d.doc_display));

    let docRowsHtml = `
      <tr>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; color: #64748b;">1</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; font-weight: 600; color: #0f172a;">Recent Passport Size Photograph</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; color: #475569;">JPEG / JPG (Max 50 KB)</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; font-weight: 600; color: #dc2626;">Mandatory</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; font-weight: 600; color: #16a34a;"><span style="background: #f0fdf4; border: 1px solid #86efac; padding: 2px 6px; border-radius: 4px;">Uploaded (Verified ✓)</span></td>
      </tr>
      <tr>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; color: #64748b;">2</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; font-weight: 600; color: #0f172a;">Candidate Specimen Signature</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; color: #475569;">JPEG / JPG (Max 30 KB)</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; font-weight: 600; color: #dc2626;">Mandatory</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; font-weight: 600; color: #16a34a;"><span style="background: #f0fdf4; border: 1px solid #86efac; padding: 2px 6px; border-radius: 4px;">Uploaded (Verified ✓)</span></td>
      </tr>
    `;

    let docCounter = 3;
    mappedDocs.forEach((d: any) => {
      const dName = (d.docname || '').toLowerCase();
      if (dName === 'photo' || dName === 'signature') return;

      const docTitle = d.doc_display || d.docdisplay || d.docname || `Document ${docCounter}`;
      const docSize = d.doc_size ? `PDF/JPEG (Max ${d.doc_size} KB)` : 'PDF/JPEG (Max 200 KB)';
      const isMand = d.mendatory ? 'Mandatory' : 'Optional';
      const mandColor = d.mendatory ? '#dc2626' : '#0284c7';
      docRowsHtml += `
        <tr>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; color: #64748b;">${docCounter}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; font-weight: 600; color: #0f172a;">${docTitle}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; color: #475569;">${docSize}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; font-weight: 600; color: ${mandColor};">${isMand}</td>
          <td style="padding: 6px 8px; border: 1px solid #cbd5e1; text-align: center; font-weight: 600; color: #16a34a;"><span style="background: #f0fdf4; border: 1px solid #86efac; padding: 2px 6px; border-radius: 4px;">{{DOC_${docCounter}_STATUS}} (Uploaded ✓)</span></td>
        </tr>
      `;
      docCounter++;
    });



    return `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.45; width: 100%; max-width: 100%; box-sizing: border-box; margin: 0 auto;">

  <!-- Official Authority Header -->
  <div style="text-align: center; margin-bottom: 16px; border-bottom: 2px solid #0284c7; padding-bottom: 12px; position: relative;">
    <h1 style="margin: 0; font-size: 15px; font-weight: 800; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.8px;">
      GOVERNMENT OF <span ${varStyleBlue}>${stateName.toUpperCase()}</span>
    </h1>
    <h2 style="margin: 3px 0 0 0; font-size: 16px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
      <span ${varStyle}>${departmentName.toUpperCase()}</span>
    </h2>
    <h3 style="margin: 3px 0 0 0; font-size: 13.5px; font-weight: 700; color: #0369a1; text-transform: uppercase;">
      <span ${varStyle}>${officeName}</span>
    </h3>
    <p style="margin: 2px 0 0 0; font-size: 11px; font-weight: 500; color: #64748b;">
      <span ${varStyle}>${officeAddress}${district ? `, ${district}` : ''}</span>
    </p>

    <div style="margin-top: 10px; padding: 4px 16px; background-color: #f0fdf4; border: 1.5px solid #86efac; border-radius: 6px; display: inline-block;">
      <span style="font-size: 13px; font-weight: 800; color: #15803d; text-transform: uppercase; letter-spacing: 0.8px;">
        ACKNOWLEDGEMENT RECEIPT
      </span>
    </div>

    <div style="display: flex; justify-content: space-between; margin-top: 10px; font-size: 11px; font-weight: 600; color: #475569; text-align: left; border-top: 1px dashed #cbd5e1; padding-top: 5px;">
      <div>RECRUITMENT ORDER NO: <strong ${varStyle}>${recNo}</strong></div>
      <div style="text-align: right;">DATE OF ISSUE: <strong ${varStyle}>${recDateStr}</strong></div>
    </div>
  </div>

  <!-- Section 1: Application Summary Table -->
  <p style="margin-top: 0; margin-bottom: 5px; font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    1. Application &amp; Registration Summary:
  </p>
  <table border="1" cellpadding="5" cellspacing="0" style="width: 100%; table-layout: fixed; border-collapse: collapse; margin-bottom: 14px; font-size: 11.5px; border: 1px solid #cbd5e1; word-break: break-word; box-sizing: border-box;">
    <tbody>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569; width: 22%;">Registration / App. No.:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; font-weight: 700; color: #0369a1; width: 28%;">${tokenBadge('REGISTRATION_NO')}</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569; width: 22%;">Submission Date &amp; Time:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; font-weight: 600; color: #0f172a; width: 28%;">${tokenBadge('SUBMISSION_TIMESTAMP')}</td>
      </tr>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Post Applied For:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; font-weight: 700; color: #0f172a;"><strong ${varStyle}>${postName}</strong></td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Post Code:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;"><strong ${varStyle}>Post #${postCode}</strong></td>
      </tr>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Total Vacancies:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;"><strong ${varStyle}>${totalVacancy}</strong></td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Scale of Pay / Pay Band:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;"><span ${varStyle}>${payBand}</span></td>
      </tr>
    </tbody>
  </table>

  <!-- Section 2: Candidate Personal Particulars Table (With Photo & Signature Box on the Right) -->
  <p style="margin-top: 0; margin-bottom: 5px; font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    2. Candidate Personal Particulars:
  </p>
  <table border="1" cellpadding="5" cellspacing="0" style="width: 100%; table-layout: fixed; border-collapse: collapse; margin-bottom: 14px; font-size: 11.5px; border: 1px solid #cbd5e1; word-break: break-word; box-sizing: border-box;">
    <tbody>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569; width: 18%;">Candidate's Full Name:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; font-weight: 700; color: #0f172a; width: 26%;">${tokenBadge('CANDIDATE_NAME')}</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569; width: 18%;">Date of Birth:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; width: 18%;">${tokenBadge('DATE_OF_BIRTH')}</td>
        <td rowspan="5" style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; vertical-align: middle; width: 20%; background-color: #fafbfc;">
          <div contenteditable="false" data-dynamic-param="true" style="width: 105px; max-width: 95%; height: 130px; border: 2px dashed #94a3b8; background-color: #f8fafc; display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 0 auto; border-radius: 4px; user-select: none; box-sizing: border-box;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display: block; margin: 0 auto;"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>
            <span style="font-size: 10px; font-weight: 700; color: #334155; margin-top: 4px;">[ Photo Box ]</span>
            <span style="margin-top: 3px;">${tokenBadge('CANDIDATE_PHOTO')}</span>
            <span style="font-size: 8.5px; color: #64748b; margin-top: 2px;">(Recent Photo)</span>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Father's / Guardian's Name:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge('FATHER_NAME')}</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Gender:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge('GENDER')}</td>
      </tr>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Mother's Name:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge('MOTHER_NAME')}</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Social Category:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; font-weight: 700; color: #0284c7;">${tokenBadge('COMMUNITY_CATEGORY')}</td>
      </tr>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Mobile Number:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge('MOBILE_NUMBER')}</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Age:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge('CALCULATED_AGE')}</td>
      </tr>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Email Address:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge('EMAIL_ID')}</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Aadhaar / ID Card No.:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge('AADHAAR_ID_NO')}</td>
      </tr>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Permanent Address:</td>
        <td colspan="3" style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge('PERMANENT_ADDRESS')}</td>
        <td rowspan="2" style="padding: 3px; border: 1px solid #cbd5e1; text-align: center; vertical-align: middle; background-color: #fafbfc;">
          <div contenteditable="false" data-dynamic-param="true" style="width: 105px; max-width: 95%; height: 40px; border: 1.5px dashed #94a3b8; background-color: #f8fafc; display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 0 auto; border-radius: 4px; user-select: none; box-sizing: border-box;">
            <span style="font-size: 9.5px; font-weight: 700; color: #334155;">[ Specimen Signature ]</span>
            <span style="margin-top: 1px;">${tokenBadge('CANDIDATE_SIGNATURE')}</span>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Correspondence Address:</td>
        <td colspan="3" style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge('COMMUNICATION_ADDRESS')}</td>
      </tr>
      ${extraRowsHtml}
    </tbody>
  </table>

  <!-- Section 3: Educational Qualifications Table (Fixed 100% Width Matrix) -->
  <p style="margin-top: 0; margin-bottom: 5px; font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    3. Educational Qualifications Record:
  </p>
  <table border="1" cellpadding="5" cellspacing="0" style="width: 100%; table-layout: fixed; border-collapse: collapse; margin-bottom: 14px; font-size: 11px; border: 1px solid #cbd5e1; word-break: break-word; box-sizing: border-box;">
    <thead>
      <tr style="background-color: #f1f5f9; color: #0f172a; text-align: left;">
        <th style="padding: 6px 3px; border: 1px solid #cbd5e1; width: 4%; text-align: center;">Sl.</th>
        <th style="padding: 6px 6px; border: 1px solid #cbd5e1; width: 22%;">Examination / Degree Title</th>
        <th style="padding: 6px 4px; border: 1px solid #cbd5e1; width: 15%; text-align: center;">Stream / Discipline</th>
        <th style="padding: 6px 4px; border: 1px solid #cbd5e1; width: 19%; text-align: center;">Board / University</th>
        <th style="padding: 6px 3px; border: 1px solid #cbd5e1; width: 9%; text-align: center;">Passing Year</th>
        <th style="padding: 6px 3px; border: 1px solid #cbd5e1; width: 11%; text-align: center;">Roll / Reg. No.</th>
        <th style="padding: 6px 3px; border: 1px solid #cbd5e1; width: 10%; text-align: center;">Marks / Total</th>
        <th style="padding: 6px 3px; border: 1px solid #cbd5e1; width: 10%; text-align: center;">% / Grade</th>
      </tr>
    </thead>
    <tbody>
      ${qualsTableRows}
    </tbody>
  </table>

  <!-- Section 4: Work Experience Table -->
  <p style="margin-top: 0; margin-bottom: 5px; font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    4. Work Experience Particulars:
  </p>
  <table border="1" cellpadding="5" cellspacing="0" style="width: 100%; table-layout: fixed; border-collapse: collapse; margin-bottom: 14px; font-size: 11px; border: 1px solid #cbd5e1; word-break: break-word; box-sizing: border-box;">
    <thead>
      <tr style="background-color: #f1f5f9; color: #0f172a; text-align: left;">
        <th style="padding: 6px 3px; border: 1px solid #cbd5e1; width: 4%; text-align: center;">Sl.</th>
        <th style="padding: 6px 6px; border: 1px solid #cbd5e1; width: 24%;">Organization / Employer Name</th>
        <th style="padding: 6px 4px; border: 1px solid #cbd5e1; width: 18%;">Designation / Post Held</th>
        <th style="padding: 6px 3px; border: 1px solid #cbd5e1; width: 11%; text-align: center;">From Date</th>
        <th style="padding: 6px 3px; border: 1px solid #cbd5e1; width: 11%; text-align: center;">To Date</th>
        <th style="padding: 6px 3px; border: 1px solid #cbd5e1; width: 10%; text-align: center;">Duration</th>
        <th style="padding: 6px 6px; border: 1px solid #cbd5e1; width: 22%;">Nature of Duties</th>
      </tr>
    </thead>
    <tbody>
      ${expTableContent}
    </tbody>
  </table>

  <!-- Section 5: Uploaded Documents & Enclosures -->
  <p style="margin-top: 0; margin-bottom: 5px; font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    5. Uploaded Documents &amp; Certificates:
  </p>
  <table border="1" cellpadding="5" cellspacing="0" style="width: 100%; table-layout: fixed; border-collapse: collapse; margin-bottom: 14px; font-size: 11px; border: 1px solid #cbd5e1; word-break: break-word; box-sizing: border-box;">
    <thead>
      <tr style="background-color: #f1f5f9; color: #0f172a; text-align: left;">
        <th style="padding: 6px 3px; border: 1px solid #cbd5e1; width: 4%; text-align: center;">Sl.</th>
        <th style="padding: 6px 6px; border: 1px solid #cbd5e1; width: 36%;">Document Title / Description</th>
        <th style="padding: 6px 4px; border: 1px solid #cbd5e1; width: 20%; text-align: center;">Prescribed Format &amp; Size</th>
        <th style="padding: 6px 4px; border: 1px solid #cbd5e1; width: 15%; text-align: center;">Requirement</th>
        <th style="padding: 6px 4px; border: 1px solid #cbd5e1; width: 25%; text-align: center;">Uploaded File Status</th>
      </tr>
    </thead>
    <tbody>
      ${docRowsHtml}
    </tbody>
  </table>

  <!-- Section 6: Fee Payment & Transaction Status -->
  <p style="margin-top: 0; margin-bottom: 5px; font-size: 12px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    6. Application Fee &amp; Payment Status:
  </p>
  <table border="1" cellpadding="5" cellspacing="0" style="width: 100%; table-layout: fixed; border-collapse: collapse; margin-bottom: 14px; font-size: 11.5px; border: 1px solid #cbd5e1; word-break: break-word; box-sizing: border-box;">
    <tbody>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569; width: 22%;">Fee Payment Status:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; font-weight: 700; color: #16a34a; width: 28%;"><span style="background: #f0fdf4; border: 1px solid #86efac; padding: 2px 8px; border-radius: 4px;">${tokenBadge('PAYMENT_STATUS')} (PAID / EXEMPTED ✓)</span></td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569; width: 22%;">Amount Remitted:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; font-weight: 700; color: #0f172a; width: 28%;">${tokenBadge('AMOUNT_PAID')}</td>
      </tr>
      <tr>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Transaction Ref / UTR No.:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge('TRANSACTION_REFERENCE_NO')}</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1; background-color: #f8fafc; font-weight: 600; color: #475569;">Payment Date &amp; Time:</td>
        <td style="padding: 5px 8px; border: 1px solid #cbd5e1;">${tokenBadge('PAYMENT_TIMESTAMP')}</td>
      </tr>
    </tbody>
  </table>

  <!-- Section 7: Candidate Undertaking & Declaration -->
  <div style="border: 1px solid #cbd5e1; border-radius: 6px; padding: 12px; background-color: #f8fafc; margin-bottom: 14px;">
    <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: 700; color: #0f172a; text-transform: uppercase;">
      Applicant Self-Declaration / Undertaking:
    </p>
    <p style="margin: 0; font-size: 11.5px; color: #334155; line-height: 1.6; font-style: italic;">
      "I hereby declare that all particulars, academic qualifications, and documents submitted in this online application are true, correct, and complete to the best of my knowledge and belief. I have verified all details prior to final submission. I understand that if any statement is found false, incorrect, or misleading at any stage, my candidature/selection shall be cancelled summarily without notice."
    </p>
    <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 14px; padding-top: 8px; border-top: 1px dashed #cbd5e1; font-size: 11.5px;">
      <div>
        <div>Date of Submission: <strong>${tokenBadge('SUBMISSION_DATE')}</strong></div>
        <div style="margin-top: 2px;">Place of Submission: <strong>${tokenBadge('CANDIDATE_PLACE')}</strong></div>
        <div style="margin-top: 2px; font-size: 10px; color: #64748b;">IP Address: ${tokenBadge('SUBMISSION_IP')}</div>
      </div>
      <div style="text-align: center; width: 170px;">
        <div style="height: 35px; border-bottom: 1px solid #94a3b8; display: flex; align-items: center; justify-content: center;">
          ${tokenBadge('CANDIDATE_SIGNATURE')}
        </div>
        <div style="font-size: 11px; font-weight: 600; color: #475569; margin-top: 4px;">Candidate's Specimen Signature</div>
      </div>
    </div>
  </div>

  <div style="text-align: center; font-size: 10.5px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 6px;">
    *** This is an official computer-generated Application Acknowledgement Slip issued under <strong style="color: #0f172a;">${officeName}</strong>. No manual signature required. ***
  </div>

</div>`
  .replace(/Pe\s+Locality\s*:/gi, 'Locality:')
  .replace(/Pe\s+Locality\b/gi, 'Locality')
  .replace(/Age\s+on\s+Cut-off\s*:/gi, 'Age:')
  .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '')
  .replace(/[^\u0000-\uFFFF]/g, '');
  }, [step1Data]);

  // Fetch acknowledgement page data for selected post
  const fetchAcknowledgementPage = useCallback(async (pCodeStr: string) => {
    const pCode = Number(pCodeStr);
    const numericRecId = Number(recId);
    if (isNaN(pCode) || pCode <= 0 || isNaN(numericRecId) || numericRecId <= 0) return;

    setLoading(true);
    setError(null);
    try {
      const res = await getAcknowledgementPageApi(numericRecId, pCode);
      if (res?.success && res.data) {
        setAckData(res.data);
        const activePost = postsList.find((p: any) => String(p.post_code) === pCodeStr) || postsList[0];
        const postData = res.data.selected_post || activePost;

        let htmlToUse = '';
        const savedAck = res.data.custom_ack ? res.data.custom_ack.trim() : '';
        const inSync = isAckInSyncWithPost(savedAck, postData);
        const outdated = isOutdatedAck(savedAck);

        if (savedAck && inSync && !outdated) {
          htmlToUse = savedAck
            .replace(/Pe\s+Locality\s*:/gi, 'Locality:')
            .replace(/Pe\s+Locality\b/gi, 'Locality')
            .replace(/Age\s+on\s+Cut-off\s*:/gi, 'Age:')
            .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '')
            .replace(/[^\u0000-\uFFFF]/g, '');
        } else {
          htmlToUse = generateFormalAcknowledgementSlip(res.data, activePost);
        }

        setEditorContent(htmlToUse);
        if (editorRef.current) {
          editorRef.current.innerHTML = htmlToUse;
        }
      }
    } catch (err: any) {
      console.error('Failed to load acknowledgement page:', err);
      setError(err?.response?.data?.message || err?.message || 'Failed to load acknowledgement page details');
    } finally {
      setLoading(false);
    }
  }, [recId, postsList, generateFormalAcknowledgementSlip]);

  useEffect(() => {
    if (selectedPost) {
      fetchAcknowledgementPage(selectedPost);
    }
  }, [selectedPost, fetchAcknowledgementPage]);

  // Sync editor innerHTML when editorContent or loading changes
  useEffect(() => {
    if (!loading && editorRef.current && editorContent) {
      if (editorRef.current.innerHTML !== editorContent) {
        editorRef.current.innerHTML = editorContent;
      }
    }
  }, [loading, selectedPost]);

  // Rich Text Editor Commands
  const executeCommand = (command: string, value: string | undefined = undefined) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setEditorContent(editorRef.current.innerHTML);
    }
  };

  const handleUndo = () => {
    executeCommand('undo');
  };

  const handleRedo = () => {
    executeCommand('redo');
  };

  const handleCopy = async () => {
    if (!editorRef.current) return;
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      document.execCommand('copy');
      toast.info('Selected text copied!');
    } else {
      try {
        await navigator.clipboard.writeText(editorRef.current.innerText);
        toast.info('Full document text copied to clipboard!');
      } catch {
        document.execCommand('copy');
      }
    }
  };

  const handlePaste = async () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        document.execCommand('insertText', false, text);
        if (editorRef.current) {
          setEditorContent(editorRef.current.innerHTML);
        }
        toast.info('Pasted from clipboard!');
      }
    } catch {
      document.execCommand('paste');
    }
  };

  const handleResetTemplate = () => {
    const activePost = postsList.find((p: any) => String(p.post_code) === selectedPost) || postsList[0];
    const freshData = ackData ? { ...ackData, custom_ack: '' } : null;
    const generatedHtml = generateFormalAcknowledgementSlip(freshData, activePost);
    setEditorContent(generatedHtml);
    if (editorRef.current) {
      editorRef.current.innerHTML = generatedHtml;
    }
    toast.info('Acknowledgement slip reset to official tabular receipt template.');
  };

  // Check if a specific node is a protected dynamic data element
  const isReadOnlyNode = (node: Node | null): boolean => {
    if (!node || node === editorRef.current) return false;
    if (node instanceof HTMLElement) {
      if (node.getAttribute('data-dynamic-param') === 'true' || node.getAttribute('data-dynamic-section')) return true;
      if (node.getAttribute('contenteditable') === 'false') {
        if (node === editorRef.current || node === editorRef.current?.firstElementChild) return false;
        return true;
      }
      const closest = node.closest('[data-dynamic-param="true"], [data-dynamic-section]');
      if (closest && closest !== editorRef.current && closest !== editorRef.current?.firstElementChild) return true;
    } else if (node.parentElement && node.parentElement !== editorRef.current && node.parentElement !== editorRef.current?.firstElementChild) {
      const closest = node.parentElement.closest('[data-dynamic-param="true"], [data-dynamic-section]');
      if (closest && closest !== editorRef.current && closest !== editorRef.current?.firstElementChild) return true;
    }
    return false;
  };

  // Guard read-only parameter badges and dynamic sections on backspace / delete
  const isCaretAdjacentToReadOnly = (direction: 'left' | 'right'): boolean => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return false;

    const range = selection.getRangeAt(0);
    const container = range.startContainer;
    const offset = range.startOffset;

    if (direction === 'left') {
      if (container.nodeType === Node.ELEMENT_NODE) {
        const elem = container as Element;
        if (offset > 0) {
          const prevChild = elem.childNodes[offset - 1];
          if (isReadOnlyNode(prevChild)) return true;
        }
      } else if (container.nodeType === Node.TEXT_NODE) {
        if (offset === 0) {
          const prev = container.previousSibling;
          if (isReadOnlyNode(prev)) return true;
        }
      }
    } else {
      if (container.nodeType === Node.ELEMENT_NODE) {
        const elem = container as Element;
        if (offset < elem.childNodes.length) {
          const nextChild = elem.childNodes[offset];
          if (isReadOnlyNode(nextChild)) return true;
        }
      } else if (container.nodeType === Node.TEXT_NODE) {
        const textLen = (container as Text).length;
        if (offset >= textLen) {
          const next = container.nextSibling;
          if (isReadOnlyNode(next)) return true;
        }
      }
    }
    return false;
  };

  // Check if a non-collapsed selection spans across or includes any read-only element
  const selectionSpansReadOnly = (): boolean => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return false;
    const range = selection.getRangeAt(0);
    if (range.collapsed) return false;

    const fragment = range.cloneContents();
    if (fragment.querySelector('[data-dynamic-param="true"], [data-dynamic-section]')) {
      return true;
    }
    for (let i = 0; i < fragment.childNodes.length; i++) {
      if (isReadOnlyNode(fragment.childNodes[i])) return true;
    }

    return false;
  };

  // Keyboard shortcut listener for contentEditable with dynamic param protection
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const key = e.key;
    const isCtrl = e.ctrlKey || e.metaKey;

    // 1. If selection spans or touches read-only dynamic parameters
    if (selectionSpansReadOnly()) {
      const allowNavKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', 'Escape'];
      if (!allowNavKeys.includes(key) && !(isCtrl && (key.toLowerCase() === 'c' || key.toLowerCase() === 'a'))) {
        e.preventDefault();
        toast.warn('Dynamic parameters and candidate fields cannot be edited or removed.', { toastId: 'ro-warn' });
        return;
      }
    }

    // 2. Guard Backspace right after read-only badge
    if (key === 'Backspace') {
      if (isCaretAdjacentToReadOnly('left')) {
        e.preventDefault();
        toast.warn('Dynamic parameters and candidate field slots cannot be removed.', { toastId: 'ro-warn' });
        return;
      }
    }

    // 3. Guard Delete right before read-only badge
    if (key === 'Delete') {
      if (isCaretAdjacentToReadOnly('right')) {
        e.preventDefault();
        toast.warn('Dynamic parameters and candidate field slots cannot be removed.', { toastId: 'ro-warn' });
        return;
      }
    }

    // 4. Undo / Redo shortcuts
    if (!isCtrl) return;
    const lowerKey = key.toLowerCase();
    if (lowerKey === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        executeCommand('redo');
      } else {
        executeCommand('undo');
      }
    } else if (lowerKey === 'y') {
      e.preventDefault();
      executeCommand('redo');
    }
  };

  // Save current post acknowledgement
  const saveCurrentPostAcknowledgement = async (pCodeStr: string): Promise<boolean> => {
    const pCode = Number(pCodeStr);
    const numericRecId = Number(recId);
    if (isNaN(pCode) || pCode <= 0 || isNaN(numericRecId) || numericRecId <= 0) {
      toast.error('Invalid recruitment or post context.');
      return false;
    }

    const currentContent = editorRef.current ? editorRef.current.innerHTML : editorContent;
    // Strip 4-byte characters (such as emojis like camera U+1F4F7 \xF0\x9F\x93\xB7) to prevent MySQL utf8/utf8mb3 column errors
    const sanitizedContent = (currentContent || '')
      .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '')
      .replace(/[^\u0000-\uFFFF]/g, '');

    setSaving(true);
    try {
      await updateAcknowledgementPageApi({
        rec_id: numericRecId,
        post_code: pCode,
        ack_page: sanitizedContent
      });

      setConfiguredPosts((prev) => ({ ...prev, [pCodeStr]: true }));
      return true;
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to save acknowledgement page');
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Handle post switch in dropdown
  const handlePostChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newPostCode = e.target.value;
    if (!newPostCode || newPostCode === selectedPost) return;
    setSelectedPost(newPostCode);
  };

  // Outer submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPost) {
      toast.error('Please select a post to save.');
      return;
    }

    // 1. Save current selected post
    const currentSaved = await saveCurrentPostAcknowledgement(selectedPost);
    if (!currentSaved) return;

    const updatedConfigured = { ...configuredPosts, [selectedPost]: true };
    setConfiguredPosts(updatedConfigured);

    // 2. Check if all posts from Step 1 are configured
    const unconfigured = postOptions.filter((opt) => !updatedConfigured[opt.val]);

    if (unconfigured.length > 0) {
      const nextPending = unconfigured[0];

      toast.warn(
        () => (
          <div className="flex flex-col gap-2">
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              Pending Acknowledgement Configuration!
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-300">
              Acknowledgement for <strong>{unconfigured.length} post(s)</strong> remains unconfigured ({unconfigured.map((p) => p.label.replace('  ✓', '')).join(', ')}). Switch to complete them.
            </span>
            <button
              onClick={() => {
                toast.dismiss();
                setSelectedPost(nextPending.val);
              }}
              className="self-end px-3 py-1 bg-amber-600 text-white text-xs font-medium rounded hover:bg-amber-700 transition"
            >
              Configure Next
            </button>
          </div>
        ),
        { autoClose: false, closeOnClick: false, draggable: false }
      );
      setSelectedPost(nextPending.val);
      return;
    }

    // 3. All posts configured -> finalize Step 9 and complete recruitment wizard
    try {
      const numericRecId = Number(recId);
      if (!isNaN(numericRecId) && numericRecId > 0) {
        await finalizeStep9Api(numericRecId);
      }
      toast.success('Step 9 Acknowledgement finalized successfully! Recruitment configuration complete.');
      onNext({
        step9: {
          selectedPost,
          configuredPosts: updatedConfigured,
          rec_id: numericRecId
        }
      });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to finalize Step 9');
    }
  };

  const activePostObj = postsList.find((p: any) => String(p.post_code) === selectedPost) || postsList[0];
  const postNameStr = ackData?.selected_post?.post_name || activePostObj?.post_name || 'Post';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 sm:p-6">
      {/* Top Header & Post Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            <FileCheck className="w-6 h-6 text-primary" />
            Step 9: Manage Acknowledgement Page
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure candidate application submission acknowledgement slip and receipt for <strong>{postNameStr}</strong>.
          </p>
        </div>

        {/* Post Dropdown using <FormSelect> with <option> children */}
        {postsList.length > 0 && (
          <div className="w-full md:w-80 shrink-0">
            <FormSelect
              label="Select Post to Configure"
              name="selectedPost"
              value={selectedPost}
              onChange={handlePostChange}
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
        )}
      </div>

      {/* Guidelines Callout Banner */}
      <div className="mb-6 p-4 rounded-lg bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <div className="text-xs text-blue-800 dark:text-blue-300 leading-relaxed">
          <strong>Interactive Acknowledgement Editor:</strong> The official acknowledgement receipt for <strong>{postNameStr}</strong> is displayed in the rich text editor below. Standard recruitment parameters from previous steps are safely embedded. You can customize instructions, notes, declaration clauses, and preview the sample applicant receipt before saving.
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500 space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm font-medium">Generating official acknowledgement receipt document...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Editor Container with Formatting Toolbar */}
          <div className="border border-slate-300 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm bg-white dark:bg-slate-900">

            {/* Rich Text Editor Toolbar */}
            <div className="bg-slate-100 dark:bg-slate-800 p-2.5 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">

                {/* Undo / Redo */}
                <button
                  type="button"
                  onClick={handleUndo}
                  title="Undo (Ctrl+Z)"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  title="Redo (Ctrl+Y)"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>

                <div className="h-4 w-px bg-slate-300 dark:bg-slate-600 mx-1" />

                {/* Copy / Paste / Clear All */}
                <button
                  type="button"
                  onClick={handleCopy}
                  title="Copy Selection / All (Ctrl+C)"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handlePaste}
                  title="Paste (Ctrl+V)"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition"
                >
                  <Clipboard className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleResetTemplate}
                  title="Reset to Official Tabular Slip Template"
                  className="p-1.5 hover:bg-amber-100 dark:hover:bg-amber-950/60 rounded text-amber-600 dark:text-amber-400 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <div className="h-4 w-px bg-slate-300 dark:bg-slate-600 mx-1" />

                {/* Formatting Controls */}
                <button
                  type="button"
                  onClick={() => executeCommand('bold')}
                  title="Bold (Ctrl+B)"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition font-bold"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => executeCommand('italic')}
                  title="Italic (Ctrl+I)"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition italic"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => executeCommand('underline')}
                  title="Underline (Ctrl+U)"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition underline"
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => executeCommand('strikeThrough')}
                  title="Strikethrough"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition line-through"
                >
                  <Strikethrough className="w-3.5 h-3.5" />
                </button>

                <div className="h-4 w-px bg-slate-300 dark:bg-slate-600 mx-1" />

                {/* Text Color Picker & Swatches */}
                <div className="flex items-center gap-1.5 px-1.5 py-0.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded" title="Text Color">
                  <Palette className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300" />
                  <input
                    type="color"
                    onChange={(e) => executeCommand('foreColor', e.target.value)}
                    defaultValue="#0f172a"
                    title="Custom Text Color Picker"
                    className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer rounded"
                  />
                  <div className="hidden sm:flex items-center gap-1 ml-0.5">
                    {[
                      { color: '#0f172a', title: 'Default Slate' },
                      { color: '#0284c7', title: 'Primary Blue' },
                      { color: '#16a34a', title: 'Success Green' },
                      { color: '#dc2626', title: 'Alert Red' },
                      { color: '#d97706', title: 'Amber Warning' },
                      { color: '#7c3aed', title: 'Purple' }
                    ].map((item) => (
                      <button
                        key={item.color}
                        type="button"
                        onClick={() => executeCommand('foreColor', item.color)}
                        title={item.title}
                        className="w-3 h-3 rounded-full border border-slate-300 dark:border-slate-600 hover:scale-125 transition"
                        style={{ backgroundColor: item.color }}
                      />
                    ))}
                  </div>
                </div>

                <div className="h-4 w-px bg-slate-300 dark:bg-slate-600 mx-1" />

                {/* List Controls */}
                <button
                  type="button"
                  onClick={() => executeCommand('insertUnorderedList')}
                  title="Bullet List"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => executeCommand('insertOrderedList')}
                  title="Numbered List"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition"
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                </button>

                <div className="h-4 w-px bg-slate-300 dark:bg-slate-600 mx-1" />

                {/* Alignment Controls */}
                <button
                  type="button"
                  onClick={() => executeCommand('justifyLeft')}
                  title="Align Left"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition"
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => executeCommand('justifyCenter')}
                  title="Align Center"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition"
                >
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => executeCommand('justifyRight')}
                  title="Align Right"
                  className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition"
                >
                  <AlignRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Direct ContentEditable Rich Text Notice Canvas */}
            <div className="p-2 sm:p-3 bg-slate-50/60 dark:bg-slate-950/60 min-h-[440px] overflow-x-auto">
              <div
                id="acknowledgement-editor-canvas"
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onKeyDown={handleKeyDown}
                onInput={() => {
                  if (editorRef.current) {
                    setEditorContent(editorRef.current.innerHTML);
                  }
                }}
                className="min-h-[400px] w-full max-w-full box-border p-4 sm:p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm text-slate-800 dark:text-slate-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition overflow-x-auto"
                style={{ outline: 'none' }}
              />
            </div>

          </div>

          {/* Action Buttons: Positioned together on the right matching Steps 7 & 8 */}
          <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
            <Button
              type="button"
              onClick={onBack}
              disabled={saving}
              className="px-8 bg-slate-600 hover:bg-slate-700 text-white dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              Back
            </Button>

            <Button
              type="submit"
              disabled={saving}
              className="px-8 bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 font-medium disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  Saving Acknowledgement...
                </>
              ) : (
                'Save & Complete Recruitment'
              )}
            </Button>
          </div>

        </form>
      )}

    </div>
  );
};

export default Step9Acknowledgement;
