import React, { useState, useEffect, useCallback, useRef } from 'react';
import Button from '../../../../components/Button/Button';
import {
  getInstructionPageApi,
  updateInstructionPageApi,
  finalizeStep8Api
} from '../../../../api/recruitmentApi';
import type { InstructionPageData } from '../../../../api/recruitmentApi';
import {
  FileText,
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
  RotateCcw,
  Building2
} from 'lucide-react';
import { toast } from 'react-toastify';

interface Step8Props {
  step1Data?: any;
  initialData?: any;
  onNext: (data: any) => void;
  onBack: () => void;
}

const Step8Instructions: React.FC<Step8Props> = ({ step1Data, initialData, onNext, onBack }) => {
  const [instructionData, setInstructionData] = useState<InstructionPageData | null>(null);
  const [editorContent, setEditorContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const recId = step1Data?.rec_id || initialData?.rec_id || (new URLSearchParams(window.location.search)).get('recId');

  // Helper to format date strings for display (YYYY-MM-DD)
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

  // Enforce contenteditable="false", user-select: none, and data-dynamic attributes ONLY on dynamic data elements
  const enforceReadOnlyConstraints = useCallback((html: string): string => {
    if (!html) return html;
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');

      // 1. Ensure the outer container and general page wrappers are NEVER contenteditable="false"
      const rootDiv = doc.body.firstElementChild;
      if (rootDiv) {
        rootDiv.removeAttribute('contenteditable');
        rootDiv.removeAttribute('data-dynamic-section');
        (rootDiv as HTMLElement).style.cursor = '';
        (rootDiv as HTMLElement).style.userSelect = '';
        ((rootDiv as HTMLElement).style as any).webkitUserSelect = '';
      }

      // Also ensure any header wrapper div is NOT marked contenteditable="false"
      const headerDivs = doc.querySelectorAll('div[data-dynamic-section="header"]');
      headerDivs.forEach(h => {
        h.removeAttribute('contenteditable');
        h.removeAttribute('data-dynamic-section');
        (h as HTMLElement).style.cursor = '';
        (h as HTMLElement).style.userSelect = '';
        ((h as HTMLElement).style as any).webkitUserSelect = '';
      });

      // 2. Specific Dynamic Blocks that came from previous steps:
      // A. Clause 2 Table: Posts, vacancies & scale of pay
      const table = doc.querySelector('table');
      if (table) {
        const tableContainer = table.parentElement && table.parentElement !== doc.body && table.parentElement !== rootDiv
          ? table.parentElement
          : table;
        tableContainer.setAttribute('contenteditable', 'false');
        tableContainer.setAttribute('data-dynamic-section', 'table');
        (tableContainer as HTMLElement).style.userSelect = 'none';
        ((tableContainer as HTMLElement).style as any).webkitUserSelect = 'none';
        (tableContainer as HTMLElement).style.cursor = 'not-allowed';
      }

      // B. Clause 3 (Educational Qualifications), Clause 4 (Work Experience), Clause 6 (Document specifications)
      const allPs = Array.from(doc.querySelectorAll('p'));
      allPs.forEach(p => {
        const txt = (p.textContent || '').trim();
        if (txt.includes('Essential Educational Qualifications') || txt.includes('3. Essential Educational')) {
          let next = p.nextElementSibling;
          if (next && next.tagName === 'DIV' && next !== rootDiv) {
            next.setAttribute('contenteditable', 'false');
            next.setAttribute('data-dynamic-section', 'qualifications');
            (next as HTMLElement).style.userSelect = 'none';
            ((next as HTMLElement).style as any).webkitUserSelect = 'none';
            (next as HTMLElement).style.cursor = 'not-allowed';
          }
        } else if (txt.includes('Work Experience Requirements') || txt.includes('4. Work Experience')) {
          let next = p.nextElementSibling;
          if (next && next.tagName === 'DIV' && next !== rootDiv) {
            next.setAttribute('contenteditable', 'false');
            next.setAttribute('data-dynamic-section', 'experience');
            (next as HTMLElement).style.userSelect = 'none';
            ((next as HTMLElement).style as any).webkitUserSelect = 'none';
            (next as HTMLElement).style.cursor = 'not-allowed';
          }
        } else if (txt.includes('Mandatory Scanned Document') || txt.includes('6. Mandatory Scanned Document')) {
          let next = p.nextElementSibling;
          if (next && next.tagName === 'DIV' && next !== rootDiv) {
            next.setAttribute('contenteditable', 'false');
            next.setAttribute('data-dynamic-section', 'documents');
            (next as HTMLElement).style.userSelect = 'none';
            ((next as HTMLElement).style as any).webkitUserSelect = 'none';
            (next as HTMLElement).style.cursor = 'not-allowed';
          }
        }
      });

      // 3. Dynamic parameter badges: dates (start date, end date, cutoff date), fees, office, rec no, vacancies
      const elements = doc.querySelectorAll('span, strong');
      elements.forEach(el => {
        const title = el.getAttribute('title') || '';
        const style = el.getAttribute('style') || '';
        const isParam = el.getAttribute('data-dynamic-param') === 'true';
        if (isParam || title.toLowerCase().includes('read-only') || title.toLowerCase().includes('parameter') || style.includes('dashed')) {
          el.setAttribute('contenteditable', 'false');
          el.setAttribute('data-dynamic-param', 'true');
          (el as HTMLElement).style.userSelect = 'none';
          ((el as HTMLElement).style as any).webkitUserSelect = 'none';
          (el as HTMLElement).style.cursor = 'not-allowed';
        }
      });

      return doc.body.innerHTML;
    } catch {
      return html;
    }
  }, []);

  // Sanitize Notice HTML for existing saved custom instruction, enforce read-only constraints, and clean unwanted text
  const cleanSavedNoticeHtml = useCallback((html: string): string => {
    if (!html) return html;
    let clean = html;
    clean = clean.replace(/ADVERTISEMENT NO:/gi, 'RECRUITMENT NO:');
    clean = clean.replace(/\s*\(\s*Step\s*\d+(\s*&amp;|\s*&\s*Step\s*\d+)*\s*\)/gi, '');
    clean = clean
      .replace(/\bcand_id\b|\bcan_id\b|\bcanid\b|\bcandidate_id\b|\bcid\b/gi, '')
      .replace(/\bcategory\b|\bcat_id\b/gi, '');

    // Remove restrictive event attributes but keep user-select protections
    clean = clean
      .replace(/\s*oncopy="[^"]*"/gi, '')
      .replace(/\s*oncut="[^"]*"/gi, '')
      .replace(/\s*ondragstart="[^"]*"/gi, '');

    return enforceReadOnlyConstraints(clean);
  }, [enforceReadOnlyConstraints]);

  // Generate comprehensive, formal Government Recruitment Notice HTML covering ALL posts in the recruitment
  const generateConsolidatedRecruitmentNotice = useCallback((data: InstructionPageData | null, customInstructionText?: string): string => {
    // Readonly parameter badge style - strictly non-editable, non-removable
    const varStyle = 'contenteditable="false" data-dynamic-param="true" style="border-bottom: 1.5px dashed #0284c7; background-color: #f1f5f9; padding: 0 4px; border-radius: 3px; display: inline-block; color: #0f172a; user-select: none; -webkit-user-select: none; cursor: not-allowed;" title="Read-only parameter from previous steps (non-editable)"';
    const varStyleBlue = 'contenteditable="false" data-dynamic-param="true" style="border-bottom: 1.5px dashed #0284c7; background-color: #f1f5f9; padding: 0 4px; border-radius: 3px; display: inline-block; color: #0284c7; user-select: none; -webkit-user-select: none; cursor: not-allowed;" title="Read-only parameter from previous steps (non-editable)"';

    // If customInstructionText is already present, return it with enforced read-only constraints
    if (customInstructionText && customInstructionText.trim().length > 0) {
      return enforceReadOnlyConstraints(customInstructionText);
    }

    // Office, Department & Authority details
    const stateName = data?.state_name || 'GOVERNMENT OF ASSAM';
    const departmentName = data?.department || (data?.office_name ? `Department of ${data.office_name.replace(/Office\b/gi, '').trim()}` : 'Department of Personnel');
    const officeName = data?.office_name || 'Office of the Recruitment Authority';
    const officeAddress = data?.office_address || '';
    const district = data?.district || '';
    const recNo = data?.rec_number || step1Data?.formData?.rec_number || step1Data?.rec_number || 'N/A';
    const fromDate = data?.from_date || formatDisplayDate(step1Data?.formData?.start_date || step1Data?.start_date) || 'Opening Date';
    const toDate = data?.to_date || formatDisplayDate(step1Data?.formData?.end_date || step1Data?.end_date) || 'Closing Date';
    const recDateStr = data?.rec_date || fromDate;

    // Consolidate posts list
    const posts = (data?.posts && data.posts.length > 0)
      ? data.posts
      : (step1Data?.postDetails || []).map((p: any) => ({
          post_code: Number(p.post_code) || 0,
          post_name: p.post_name,
          total_vacancy: String(p.total_vacancy || '0'),
          pay_band: p.pay_band || 'Standard Govt Pay Scale',
        }));

    const totalVacanciesNum = data?.total_vacancies || posts.reduce((acc: number, p: any) => acc + (Number(p.total_vacancy) || 0), 0);

    // 1. Posts Summary Table Rows
    const postsTableRows = posts.map((p: any, idx: number) => `
      <tr>
        <td style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center; color: #64748b;">${idx + 1}</td>
        <td style="padding: 8px 10px; border: 1px solid #cbd5e1; font-weight: 700; color: #0f172a;"><span ${varStyle}>${p.post_name}</span></td>
        <td style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center;"><strong ${varStyle}>${p.total_vacancy}</strong></td>
        <td style="padding: 8px 10px; border: 1px solid #cbd5e1;"><span ${varStyle}>${p.pay_band || 'Standard Govt Pay Scale'}</span></td>
      </tr>
    `).join('');

    // 2. Post-wise Educational Qualifications
    const qualsSectionHtml = posts.map((p: any, idx: number) => {
      let qItems = `<p style="margin: 3px 0 3px 20px; font-size: 13px; color: #334155;"><span ${varStyle}>Must possess prescribed qualifications recognized by the Government on or before ${toDate}.</span></p>`;
      if (p.qualifications && p.qualifications.length > 0) {
        qItems = p.qualifications.map((q: any) => {
          const title = q.fieldlabel || q.q_displayname || q.q_name;
          const reqStr = q.mendatory ? 'Mandatory' : 'Desirable';
          return `<p style="margin: 3px 0 3px 20px; font-size: 13px; color: #334155;"><span ${varStyle}>• <strong>${title}:</strong> Recognized Institution (${reqStr}).</span></p>`;
        }).join('\n');
      }
      return `
        <div style="margin-bottom: 10px;">
          <p style="margin: 4px 0; font-size: 13px; font-weight: 700; color: #0284c7;">
            3.${idx + 1} For the Post of <span ${varStyle}>${p.post_name}</span>:
          </p>
          ${qItems}
        </div>`;
    }).join('\n');

    // 3. Post-wise Work Experience
    const expSectionHtml = posts.map((p: any) => {
      const hasExp = p.experience?.experience;
      const isMand = p.experience?.mendatory;
      const expText = hasExp
        ? (isMand ? 'Prior relevant work experience is mandatory for this post' : 'Prior relevant work experience is desirable for this post')
        : 'Prior work experience is not mandatory for this post';
      return `<p style="margin: 4px 0 4px 20px; font-size: 13px; color: #334155;"><span ${varStyle}>• <strong>${p.post_name}:</strong> ${expText}.</span></p>`;
    }).join('\n');

    // 4. Age Limit & Cut-off Date & Fees
    let minAge = 18;
    let maxAge = 40;
    let cutoffDates = posts.map((p: any) => p.cutoff_date).filter(Boolean);
    let primaryCutoff = cutoffDates[0] || data?.cutoff_date || '';

    let categoryMap: Record<string, { min: number; max: number; fee: number }> = {};
    posts.forEach((p: any) => {
      if (p.age_categories && p.age_categories.length > 0) {
        p.age_categories.forEach((c: any) => {
          const cat = c.category || 'General';
          const cMin = Number(c.age_min) || 18;
          const cMax = Number(c.age_max) || 38;
          const cFee = Number(c.fee) || 0;
          if (!categoryMap[cat]) {
            categoryMap[cat] = { min: cMin, max: cMax, fee: cFee };
          }
        });
      }
    });

    const feeCategoriesList = Object.keys(categoryMap);
    let feeSummary = feeCategoriesList.length > 0
      ? feeCategoriesList.map(cat => `₹${categoryMap[cat].fee} for ${cat}`).join(', ')
      : '₹0 for Unreserved, ₹0 for OBC, ₹0 for SC, ₹0 for ST, ₹0 for PWD';

    if (feeCategoriesList.length > 0) {
      minAge = Math.min(...feeCategoriesList.map(cat => categoryMap[cat].min));
      maxAge = Math.max(...feeCategoriesList.map(cat => categoryMap[cat].max));
    }

    return `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.6; padding: 4px;">

  <!-- Government & Department Header -->
  <div style="text-align: center; margin-bottom: 22px; border-bottom: 2.5px solid #0284c7; padding-bottom: 18px; position: relative;">
    <h1 style="margin: 0; font-size: 16px; font-weight: 800; color: #1e3a8a; text-transform: uppercase; letter-spacing: 1px;">
      GOVERNMENT OF <span ${varStyleBlue}>${stateName.toUpperCase()}</span>
    </h1>
    <h2 style="margin: 4px 0 0 0; font-size: 18px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px;">
      <span ${varStyle}>${departmentName.toUpperCase()}</span>
    </h2>
    <h3 style="margin: 4px 0 0 0; font-size: 15px; font-weight: 700; color: #0369a1; text-transform: uppercase;">
      <span ${varStyle}>${officeName}</span>
    </h3>
    <p style="margin: 4px 0 0 0; font-size: 12px; font-weight: 500; color: #64748b;">
      <span ${varStyle}>${officeAddress}${district ? `, ${district}` : ''}${stateName ? `, ${stateName}` : ''}</span>
    </p>
    
    <div style="margin-top: 14px; padding: 6px 14px; background-color: #f0f9ff; border: 1px solid #bae6fd; border-radius: 6px; display: inline-block;">
      <span style="font-size: 14px; font-weight: 800; color: #0369a1; text-transform: uppercase; letter-spacing: 0.8px;">
        OFFICIAL RECRUITMENT NOTIFICATION
      </span>
    </div>

    <div style="display: flex; justify-content: space-between; margin-top: 14px; font-size: 12px; font-weight: 600; color: #475569; text-align: left; border-top: 1px dashed #cbd5e1; padding-top: 10px;">
      <div>RECRUITMENT ORDER NO: <strong ${varStyle}>${recNo}</strong></div>
      <div style="text-align: right;">DATE: <strong ${varStyle}>${recDateStr}</strong></div>
    </div>
    <div style="margin-top: 6px; font-size: 12px; font-weight: 700; color: #0284c7; text-align: center;">
      ONLINE APPLICATION WINDOW: <strong ${varStyleBlue}>${fromDate}</strong> TO <strong ${varStyleBlue}>${toDate}</strong>
    </div>
  </div>

  <!-- Clause 1: Invitation -->
  <p style="margin-top: 0; margin-bottom: 16px; font-size: 13px; color: #334155; line-height: 1.7;">
    <strong style="color: #0f172a;">1. Invitation of Online Applications:</strong> Applications are invited in the prescribed online format from eligible Indian citizens for direct recruitment to the vacant positions listed below under <strong ${varStyle}>${officeName}</strong>, <strong ${varStyle}>${departmentName}</strong>. Eligible candidates must complete and submit their online applications between <strong ${varStyleBlue}>${fromDate}</strong> and <strong ${varStyleBlue}>${toDate}</strong>. Applications received through any other mode or after the deadline shall not be entertained.
  </p>

  <!-- Clause 2: Posts Summary Table (Dynamic Read-only) -->
  <p style="margin-top: 0; margin-bottom: 8px; font-size: 13px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    2. Details of Posts, Vacancies &amp; Scale of Pay:
  </p>
  <div contenteditable="false" data-dynamic-section="table" style="user-select: none; -webkit-user-select: none; margin-bottom: 20px; cursor: not-allowed; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; background-color: #fafbfc;" title="Posts & vacancies table from previous steps (non-editable)">
    <table border="1" cellpadding="8" cellspacing="0" style="width: 100%; border-collapse: collapse; font-size: 13px; border: 1px solid #cbd5e1;">
      <thead>
        <tr style="background-color: #f1f5f9; color: #0f172a; text-align: left;">
          <th style="padding: 8px 10px; border: 1px solid #cbd5e1; width: 50px; text-align: center;">Sl. No.</th>
          <th style="padding: 8px 10px; border: 1px solid #cbd5e1;">Name of Post</th>
          <th style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center; width: 130px;">Number of Vacancies</th>
          <th style="padding: 8px 10px; border: 1px solid #cbd5e1; width: 200px;">Scale of Pay / Pay Band</th>
        </tr>
      </thead>
      <tbody>
        ${postsTableRows}
        <tr style="background-color: #f8fafc; font-weight: 800;">
          <td colspan="2" style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: right; color: #0f172a;">TOTAL VACANCIES:</td>
          <td style="padding: 8px 10px; border: 1px solid #cbd5e1; text-align: center; color: #0284c7;"><strong ${varStyleBlue}>${totalVacanciesNum}</strong></td>
          <td style="padding: 8px 10px; border: 1px solid #cbd5e1; color: #64748b;">—</td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- Clause 3: Qualifications (Dynamic Read-only) -->
  <p style="margin-top: 0; margin-bottom: 8px; font-size: 13px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    3. Essential Educational Qualifications:
  </p>
  <div contenteditable="false" data-dynamic-section="qualifications" style="margin-bottom: 16px; user-select: none; -webkit-user-select: none; cursor: not-allowed; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; background-color: #fafbfc;" title="Educational qualifications mapped from previous steps (non-editable)">
    ${qualsSectionHtml}
  </div>

  <!-- Clause 4: Work Experience (Dynamic Read-only) -->
  <p style="margin-top: 0; margin-bottom: 8px; font-size: 13px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    4. Work Experience Requirements:
  </p>
  <div contenteditable="false" data-dynamic-section="experience" style="margin-bottom: 16px; user-select: none; -webkit-user-select: none; cursor: not-allowed; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; background-color: #fafbfc;" title="Work experience requirements mapped from previous steps (non-editable)">
    ${expSectionHtml}
  </div>

  <!-- Clause 5: Age Limit & Fee -->
  <p style="margin-top: 0; margin-bottom: 8px; font-size: 13px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    5. Age Limit Criteria, Crucial Cut-off Reference &amp; Application Fees:
  </p>
  <p style="margin-top: 0; margin-bottom: 16px; font-size: 13px; color: #334155; line-height: 1.6;">
    The candidate must not be less than <strong ${varStyle}>${minAge} years</strong> of age and not more than <strong ${varStyle}>${maxAge} years</strong> of age.${primaryCutoff ? ` The crucial cut-off date for determining the age limit shall be calculated as on <strong ${varStyle}>${primaryCutoff}</strong>.` : ''} Upper age relaxation is admissible for SC/ST/OBC/PWD/Ex-Servicemen candidates as per Government rules. Application fee structure: <span ${varStyle}>${feeSummary}</span>.
  </p>

  <!-- Clause 6: Documents (Dynamic Read-only) -->
  <p style="margin-top: 0; margin-bottom: 8px; font-size: 13px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    6. Mandatory Scanned Document Upload Specifications:
  </p>
  <div contenteditable="false" data-dynamic-section="documents" style="margin-bottom: 16px; user-select: none; -webkit-user-select: none; cursor: not-allowed; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; background-color: #fafbfc;" title="Document specifications from previous steps (non-editable)">
    <p style="margin: 4px 0 4px 20px; font-size: 13px; color: #334155;"><span ${varStyle}>• <strong>Passport Size Color Photograph:</strong> Recent color photograph with light background (file size minimum 20 KB and maximum 50 KB, JPEG/JPG format).</span></p>
    <p style="margin: 4px 0 4px 20px; font-size: 13px; color: #334155;"><span ${varStyle}>• <strong>Specimen Signature:</strong> Clear signature on white paper with black/blue ink (file size minimum 10 KB and maximum 30 KB, JPEG/JPG format).</span></p>
    <p style="margin: 4px 0 4px 20px; font-size: 13px; color: #334155;"><span ${varStyle}>• <strong>Proof of Age &amp; Category:</strong> HSLC / Class X Admit Card or Birth Certificate; Caste Certificate (if applicable, PDF/JPEG up to 200 KB).</span></p>
    <p style="margin: 4px 0 4px 20px; font-size: 13px; color: #334155;"><span ${varStyle}>• <strong>Educational Credentials:</strong> Marksheets and Pass Certificates for all relevant qualifications (PDF/JPEG up to 200 KB).</span></p>
  </div>

  <!-- Clause 7: General Instructions -->
  <p style="margin-top: 0; margin-bottom: 8px; font-size: 13px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.2px;">
    7. General Instructions &amp; Disqualification Conditions:
  </p>
  <div style="margin-bottom: 16px;">
    <p style="margin: 4px 0 4px 20px; font-size: 13px; color: #334155;">(a) Candidates are strongly advised to carefully verify all particulars, educational credentials, and reservation selections before final submission.</p>
    <p style="margin: 4px 0 4px 20px; font-size: 13px; color: #334155;">(b) Incomplete applications, illegible document uploads, or applications submitted after the closing date (<span ${varStyle}>${toDate}</span>) will be summarily rejected without prior notice.</p>
    <p style="margin: 4px 0 4px 20px; font-size: 13px; color: #334155;">(c) Application fee once remitted shall not be refunded under any circumstances.</p>
    <p style="margin: 4px 0 4px 20px; font-size: 13px; color: #334155;">(d) Canvassing in any form, furnishing fraudulent certificates, or misrepresenting facts will result in immediate disqualification and legal prosecution under applicable law.</p>
  </div>

</div>`;
  }, [step1Data]);

  // Fetch instruction page details for recruitment
  const fetchInstructionPage = useCallback(async () => {
    const numericRecId = Number(recId);
    if (isNaN(numericRecId) || numericRecId <= 0) return;

    setLoading(true);
    setError(null);
    try {
      const res = await getInstructionPageApi(numericRecId);
      if (res?.success && res.data) {
        setInstructionData(res.data);

        const hasSavedInstruction = Boolean(
          res.data.custom_instruction && res.data.custom_instruction.trim().length > 0
        );

        let htmlToUse = '';
        if (hasSavedInstruction) {
          htmlToUse = cleanSavedNoticeHtml(res.data.custom_instruction!);
        } else {
          // If no instruction in DB, generate the full official styled notice
          htmlToUse = cleanSavedNoticeHtml(generateConsolidatedRecruitmentNotice(res.data));
        }

        setEditorContent(htmlToUse);
        if (editorRef.current) {
          editorRef.current.innerHTML = htmlToUse;
        }
      }
    } catch (err: any) {
      console.error('Failed to load instruction page:', err);
      setError(err?.response?.data?.message || err?.message || 'Failed to load instruction page details');
    } finally {
      setLoading(false);
    }
  }, [recId, cleanSavedNoticeHtml, generateConsolidatedRecruitmentNotice]);

  useEffect(() => {
    if (recId) {
      fetchInstructionPage();
    }
  }, [recId, fetchInstructionPage]);

  // Synchronize editor innerHTML on load
  useEffect(() => {
    if (!loading && editorRef.current && editorContent) {
      if (editorRef.current.innerHTML !== editorContent) {
        editorRef.current.innerHTML = editorContent;
      }
    }
  }, [loading, editorContent]);

  // Rich Text Editor Command Handlers
  const executeCommand = (command: string, value: string | undefined = undefined) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(command, false, value);
  };

  const handleUndo = () => executeCommand('undo');
  const handleRedo = () => executeCommand('redo');

  const handleCopy = async () => {
    if (!editorRef.current) return;
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      document.execCommand('copy');
    } else {
      try {
        if (navigator.clipboard && window.ClipboardItem) {
          const text = editorRef.current.innerText;
          const html = editorRef.current.innerHTML;
          const blobText = new Blob([text], { type: 'text/plain' });
          const blobHtml = new Blob([html], { type: 'text/html' });
          await navigator.clipboard.write([
            new ClipboardItem({
              'text/plain': blobText,
              'text/html': blobHtml
            })
          ]);
        } else {
          await navigator.clipboard.writeText(editorRef.current.innerText);
        }
      } catch {
        document.execCommand('copy');
      }
    }
  };

  const handlePaste = async () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    if (selectionSpansReadOnly()) {
      toast.warn('Cannot paste over read-only dynamic parameters or sections.', { toastId: 'ro-warn' });
      return;
    }
    try {
      if (navigator.clipboard && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        let pasted = false;
        for (const item of items) {
          if (item.types.includes('text/html')) {
            const blob = await item.getType('text/html');
            const html = await blob.text();
            document.execCommand('insertHTML', false, html);
            pasted = true;
            break;
          }
        }
        if (!pasted) {
          const text = await navigator.clipboard.readText();
          if (text) {
            document.execCommand('insertText', false, text);
          }
        }
      } else {
        const text = await navigator.clipboard.readText();
        if (text) {
          document.execCommand('insertText', false, text);
        }
      }
    } catch {
      document.execCommand('paste');
    }
  };

  const handleResetTemplate = () => {
    const styledHtml = cleanSavedNoticeHtml(generateConsolidatedRecruitmentNotice(instructionData));
    setEditorContent(styledHtml);
    if (editorRef.current) {
      editorRef.current.innerHTML = styledHtml;
    }
    toast.info('Notice reset to official styled template.');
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
          let prev = container.previousSibling;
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
          let next = container.nextSibling;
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const key = e.key;
    const isCtrl = e.ctrlKey || e.metaKey;

    // 1. If selection spans or touches read-only dynamic parameters
    if (selectionSpansReadOnly()) {
      const allowNavKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown', 'Escape'];
      if (!allowNavKeys.includes(key) && !(isCtrl && (key === 'c' || key === 'a'))) {
        e.preventDefault();
        toast.warn('Dynamic parameters from previous steps cannot be edited or removed.', { toastId: 'ro-warn' });
        return;
      }
    }

    // 2. Guard Backspace right after read-only badge
    if (key === 'Backspace') {
      if (isCaretAdjacentToReadOnly('left')) {
        e.preventDefault();
        toast.warn('Dynamic parameters from previous steps cannot be removed.', { toastId: 'ro-warn' });
        return;
      }
    }

    // 3. Guard Delete right before read-only badge
    if (key === 'Delete') {
      if (isCaretAdjacentToReadOnly('right')) {
        e.preventDefault();
        toast.warn('Dynamic parameters from previous steps cannot be removed.', { toastId: 'ro-warn' });
        return;
      }
    }

    // 4. Guard Cut operation
    if (isCtrl && key === 'x') {
      if (selectionSpansReadOnly()) {
        e.preventDefault();
        toast.warn('Dynamic parameters cannot be cut or removed.', { toastId: 'ro-warn' });
        return;
      }
    }

    if (!isCtrl) return;
    if (key === 'z') {
      e.preventDefault();
      if (e.shiftKey) executeCommand('redo');
      else executeCommand('undo');
    } else if (key === 'y') {
      e.preventDefault();
      executeCommand('redo');
    }
  };

  const handleBeforeInput = (e: any) => {
    if (selectionSpansReadOnly()) {
      e.preventDefault();
      return;
    }
    const inputType = e.inputType;
    if (inputType && (inputType.startsWith('deleteContentBackward') || inputType.startsWith('deleteWordBackward'))) {
      if (isCaretAdjacentToReadOnly('left')) {
        e.preventDefault();
      }
    }
    if (inputType && (inputType.startsWith('deleteContentForward') || inputType.startsWith('deleteWordForward'))) {
      if (isCaretAdjacentToReadOnly('right')) {
        e.preventDefault();
      }
    }
  };

  const handleEditorCut = (e: React.ClipboardEvent<HTMLDivElement>) => {
    if (selectionSpansReadOnly()) {
      e.preventDefault();
      toast.warn('Dynamic parameters cannot be cut or removed.', { toastId: 'ro-warn' });
    }
  };

  // Save recruitment instruction
  const handleSave = async (showToast: boolean = true): Promise<boolean> => {
    const numericRecId = Number(recId);
    if (isNaN(numericRecId) || numericRecId <= 0) {
      toast.error('Invalid recruitment context.');
      return false;
    }

    const currentContent = editorRef.current ? editorRef.current.innerHTML : editorContent;

    setSaving(true);
    try {
      const res = await updateInstructionPageApi({
        rec_id: numericRecId,
        instruction: currentContent
      });

      if (res?.success) {
        setEditorContent(currentContent);
        setInstructionData(prev => prev ? { ...prev, custom_instruction: currentContent } : null);
        if (showToast) {
          toast.success('Recruitment notice saved successfully!');
        }
        return true;
      } else {
        toast.error(res?.message || 'Failed to save instruction');
        return false;
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to save instruction');
      return false;
    } finally {
      setSaving(false);
    }
  };

  // Submit and proceed to Step 9
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const saved = await handleSave(false);
    if (!saved) return;

    try {
      const numericRecId = Number(recId);
      if (!isNaN(numericRecId) && numericRecId > 0) {
        await finalizeStep8Api(numericRecId);
      }
      toast.success('Step 8 Instructions finalized successfully!');
      onNext({
        step8: {
          rec_id: numericRecId,
          finalized: true
        }
      });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to finalize Step 8');
    }
  };

  const displayOfficeName = instructionData?.office_name || 'Recruitment Office';
  const displayDepartment = instructionData?.department || 'Department';
  const displayRecNumber = instructionData?.rec_number || step1Data?.formData?.rec_number || 'N/A';
  const totalPostsCount = instructionData?.posts?.length || step1Data?.postDetails?.length || 0;
  const totalVacanciesDisplay = instructionData?.total_vacancies || 0;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 md:p-8">
      {/* Top Header Information */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-primary" />
            Step 8: Official Recruitment Notice Document
          </h2>
          <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
              <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              {displayOfficeName}
            </span>
            <span>•</span>
            <span className="text-slate-600 dark:text-slate-300">
              {displayDepartment}
            </span>
            <span>•</span>
            <span>
              Order No: <strong className="text-slate-700 dark:text-slate-200">{displayRecNumber}</strong>
            </span>
            <span>•</span>
            <span className="text-blue-700 dark:text-blue-300 font-semibold">
              {totalPostsCount} Post(s) | {totalVacanciesDisplay} Vacancies
            </span>
          </div>
        </div>
      </div>

      {/* Guidelines Callout Banner */}
      <div className="mb-6 p-4 rounded-lg bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <div className="text-xs text-blue-800 dark:text-blue-300 leading-relaxed">
          <strong>Consolidated Recruitment Notice:</strong> This single official notification document encompasses all posts under this recruitment order, including office details, department, vacancy breakdown, eligibility criteria, and fee structures. You can modify the text directly inside the editor below before saving.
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
          <p className="text-sm font-medium">Generating consolidated recruitment notice document...</p>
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
                  title="Reset to Official Styled Notice Template"
                  className="p-1.5 hover:bg-sky-100 dark:hover:bg-sky-950/60 rounded text-sky-600 dark:text-sky-400 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <div className="h-4 w-px bg-slate-300 dark:bg-slate-600 mx-1" />

                {/* Text Formatting Controls */}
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

                {/* Color Palette Dropdown */}
                <div className="relative group">
                  <button
                    type="button"
                    title="Text Color"
                    className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-200 transition flex items-center gap-1"
                  >
                    <Palette className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  </button>
                  <div className="absolute left-0 top-full mt-1 hidden group-hover:flex items-center gap-1 bg-white dark:bg-slate-800 p-1.5 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 z-10">
                    {[
                      { color: '#0f172a', title: 'Default Slate' },
                      { color: '#0284c7', title: 'Govt Sky Blue' },
                      { color: '#16a34a', title: 'Success Green' },
                      { color: '#dc2626', title: 'Alert Red' },
                      { color: '#d97706', title: 'Warning Amber' },
                      { color: '#7c3aed', title: 'Purple' },
                    ].map(item => (
                      <button
                        key={item.color}
                        type="button"
                        onClick={() => executeCommand('foreColor', item.color)}
                        title={item.title}
                        className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-600 hover:scale-125 transition"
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
            <div className="p-6 sm:p-8 bg-slate-50/60 dark:bg-slate-950/60 min-h-[440px]">
              <div
                id="recruitment-notice-editor"
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onInput={() => {
                  if (editorRef.current) {
                    setEditorContent(editorRef.current.innerHTML);
                  }
                }}
                onBlur={() => {
                  if (editorRef.current) {
                    setEditorContent(editorRef.current.innerHTML);
                  }
                }}
                onKeyDown={handleKeyDown}
                onBeforeInput={handleBeforeInput}
                onCut={handleEditorCut}
                onDragStart={(e) => {
                  if (selectionSpansReadOnly()) {
                    e.preventDefault();
                    toast.warn('Dynamic parameters and sections cannot be dragged or removed.', { toastId: 'ro-warn' });
                  }
                }}
                onDrop={(e) => {
                  if (selectionSpansReadOnly()) {
                    e.preventDefault();
                    toast.warn('Cannot drop onto read-only dynamic parameters or sections.', { toastId: 'ro-warn' });
                  }
                }}
                className="min-h-[400px] p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm text-slate-800 dark:text-slate-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                style={{ outline: 'none' }}
              />
            </div>

          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
            <Button
              type="button"
              onClick={async () => {
                if (editorRef.current) {
                  await handleSave(false);
                }
                onBack();
              }}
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
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving Notice...
                </>
              ) : (
                'Save & Proceed to Step 9'
              )}
            </Button>
          </div>

        </form>
      )}
    </div>
  );
};

export default Step8Instructions;
