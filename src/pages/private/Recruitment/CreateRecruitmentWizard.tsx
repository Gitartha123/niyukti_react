import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Step1BasicDetails from './steps/Step1BasicDetails';
// @ts-ignore - Temporary comment to trigger TS server refresh
import Step2BasicInfoMapping from './steps/Step2BasicInfoMapping';
import Button from '../../../components/Button/Button';
import RecruitmentPageLayout from '../../../components/DashboardModules/Recruitment/RecruitmentPageLayout';
import { getRecruitmentDraftApi } from '../../../api/recruitmentApi';

import {
  FilePlus,
  AlignLeft,
  GraduationCap,
  UploadCloud,
  Briefcase,
  Users,
  CalendarClock,
  Info,
  LayoutDashboard,
  Check
} from "lucide-react";

// Mock array for all 9 steps
const steps = [
  { id: 1, label: 'Recruitment details', icon: FilePlus },
  { id: 2, label: 'Personal info', icon: AlignLeft },
  { id: 3, label: 'Educational Qualification', icon: GraduationCap },
  { id: 4, label: 'Document Uploads', icon: UploadCloud },
  { id: 5, label: 'Experience Mapping', icon: Briefcase },
  { id: 6, label: 'Age for Reservation', icon: Users },
  { id: 7, label: 'Age Cut-off Date', icon: CalendarClock },
  { id: 8, label: 'Instructions', icon: Info },
  { id: 9, label: 'Applicant Dashboard', icon: LayoutDashboard },
];

const CreateRecruitmentWizard: React.FC = () => {
  const [searchParams] = useSearchParams();
  const recIdParam = searchParams.get('recId');
  const stepParam = searchParams.get('step');
  const [currentStep, setCurrentStep] = useState(1);
  const [maxStepReached, setMaxStepReached] = useState(1);
  const [wizardData, setWizardData] = useState<any>({});
  const [isLoadingDraft, setIsLoadingDraft] = useState(false);
  const navigate = useNavigate();

  // Load existing draft if recId is present in URL
  useEffect(() => {
    if (recIdParam) {
      const fetchDraft = async () => {
        try {
          setIsLoadingDraft(true);
          const res = await getRecruitmentDraftApi(Number(recIdParam));
          if (res?.data?.recruitment) {
            const rec = res.data.recruitment;
            const posts = res.data.postDetails || [];

            const formatDateInput = (d: any) => {
              if (!d) return '';
              if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d)) {
                return d.slice(0, 10);
              }
              const dateObj = new Date(d);
              return isNaN(dateObj.getTime()) ? '' : dateObj.toISOString().split('T')[0];
            };

            const formatDateTimeInput = (d: any) => {
              if (!d) return '';
              if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(d)) {
                return d.slice(0, 16);
              }
              const dateObj = new Date(d);
              if (isNaN(dateObj.getTime())) return '';
              const pad = (n: number) => String(n).padStart(2, '0');
              const year = dateObj.getFullYear();
              const month = pad(dateObj.getMonth() + 1);
              const day = pad(dateObj.getDate());
              const hours = pad(dateObj.getHours());
              const minutes = pad(dateObj.getMinutes());
              return `${year}-${month}-${day}T${hours}:${minutes}`;
            };

            const formattedFormData = {
              rec_id: rec.rec_id,
              rid: rec.rid,
              public_url: `${window.location.origin}${rec.public_url_generated || '/' + rec.rid}`,
              rec_number: rec.rec_number || '',
              rec_date: formatDateInput(rec.rec_date),
              rec_details: rec.rec_details || '',
              public_url_userdefined: rec.public_url_userdefined || '',
              start_date: formatDateTimeInput(rec.start_date),
              end_date: formatDateTimeInput(rec.end_date),
            };

            const formattedPosts = posts.map((p: any) => ({
              post_code: String(p.post_code || ''),
              post_name: p.post_name || '',
              total_vacancy: String(p.total_vacancy || ''),
              pay_band: p.pay_band || '',
            }));

            setWizardData({
              rec_id: rec.rec_id,
              rid: rec.rid,
              step1: {
                rec_id: rec.rec_id,
                rid: rec.rid,
                formData: formattedFormData,
                postDetails: formattedPosts,
              },
            });

            // Determine stage to resume from
            const isOngoing = rec.published === 1 || rec.published === true;
            const dbStep = Number(rec.current_step) || (isOngoing ? 9 : 2);
            const allowedMax = isOngoing ? 9 : Math.max(dbStep, 2);

            let targetStep = stepParam ? parseInt(stepParam, 10) : dbStep;
            if (isNaN(targetStep) || targetStep < 1) targetStep = 1;
            targetStep = Math.min(targetStep, allowedMax);

            setCurrentStep(targetStep);
            setMaxStepReached(allowedMax);
          }
        } catch (err) {
          console.error('Failed to load recruitment draft:', err);
        } finally {
          setIsLoadingDraft(false);
        }
      };
      fetchDraft();
    }
  }, [recIdParam, stepParam]);

  // Scroll to top when step changes
  useEffect(() => {
    const mainContent = document.querySelector('main');
    if (mainContent) {
      mainContent.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentStep]);

  // Handle step navigation
  const nextStep = (data?: any, stepIndex?: number) => {
    const activeRecId = data?.rec_id || wizardData.rec_id || (recIdParam ? Number(recIdParam) : undefined);
    const activeRid = data?.rid || wizardData.rid;

    if (data && stepIndex) {
      setWizardData((prev: any) => ({
        ...prev,
        [`step${stepIndex}`]: data,
        rec_id: activeRecId,
        rid: activeRid,
      }));
    }
    const next = Math.min(currentStep + 1, steps.length);
    setMaxStepReached((prev) => Math.max(prev, next));
    setCurrentStep(next);

    if (activeRecId) {
      navigate(`/recruitments/create?recId=${activeRecId}&step=${next}`, { replace: true });
    }
  };

  const prevStep = () => {
    const prev = Math.max(currentStep - 1, 1);
    setCurrentStep(prev);
    const activeRecId = wizardData.rec_id || (recIdParam ? Number(recIdParam) : undefined);
    if (activeRecId) {
      navigate(`/recruitments/create?recId=${activeRecId}&step=${prev}`, { replace: true });
    }
  };

  const handleStepClick = (stepId: number) => {
    setCurrentStep(stepId);
    const activeRecId = wizardData.rec_id || (recIdParam ? Number(recIdParam) : undefined);
    if (activeRecId) {
      navigate(`/recruitments/create?recId=${activeRecId}&step=${stepId}`, { replace: true });
    }
  };

  // Render content based on current step
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1BasicDetails
            initialData={wizardData.step1}
            onNext={(data) => nextStep(data, 1)}
            onBack={() => navigate('/recruitments')}
          />
        );
      case 2:
        return (
          <Step2BasicInfoMapping
            step1Data={wizardData.step1}
            initialData={wizardData.step2}
            onNext={(data) => nextStep(data, 2)}
            onBack={prevStep}
          />
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-medium text-slate-600 dark:text-slate-300">
              Step {currentStep}: {steps[currentStep - 1].label}
            </h2>
            <p className="mt-2 text-slate-500">This step is under construction.</p>
            <div className="flex gap-4 mt-8">
              <Button onClick={prevStep} className="bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600">
                Previous
              </Button>
              {currentStep < steps.length && (
                <Button onClick={nextStep}>Next Step</Button>
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <RecruitmentPageLayout isLoading={isLoadingDraft}>
      {/* Stepper Header */}
      <div className="sticky top-0 z-20 mb-8 -mt-6 -mx-4 sm:-mx-6 lg:-mx-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto pt-5 pb-10 px-4 sm:px-6 lg:px-8 overflow-visible">
          <div className="flex items-center justify-between w-full mx-auto">
            {steps.map((step, index) => {
              const isActive = currentStep === step.id;
              const isCompleted = !isActive && step.id < maxStepReached;
              const isUnlocked = step.id <= maxStepReached;
              const isClickable = isUnlocked;

              // Step Circle styling:
              // Completed: Green with Checkmark
              // Active: Sidebar Color (gradient from-[#020024] to-[#090979])
              // Unlocked: Subtle sidebar theme
              // Inaccessible / Remaining: Grey
              let circleClass = "bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600";
              if (isActive) {
                circleClass = "bg-gradient-to-b from-[#020024] to-[#090979] text-white ring-4 ring-[#090979]/25 shadow-md shadow-[#090979]/30";
              } else if (isCompleted) {
                circleClass = "bg-emerald-600 text-white hover:bg-emerald-700 ring-4 ring-emerald-500/20 shadow-sm";
              } else if (isUnlocked) {
                circleClass = "bg-[#090979]/10 text-[#090979] border-2 border-[#090979]/40 hover:bg-[#090979]/20 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-700";
              }

              // Label styling:
              let labelClass = "text-slate-400 dark:text-slate-600 hidden sm:block";
              if (isActive) {
                labelClass = "text-[#090979] dark:text-indigo-400 font-bold";
              } else if (isCompleted) {
                labelClass = "text-emerald-700 dark:text-emerald-400 font-medium";
              } else if (isUnlocked) {
                labelClass = "text-[#090979]/80 dark:text-indigo-400/80 font-medium";
              }

              return (
                <React.Fragment key={step.id}>
                  {/* Step Item */}
                  <div
                    className={`relative flex flex-col items-center group transition-all ${
                      isClickable ? "cursor-pointer hover:scale-105" : "cursor-not-allowed opacity-50 select-none"
                    }`}
                    onClick={() => isClickable && handleStepClick(step.id)}
                    title={
                      isClickable
                        ? `Go to Step ${step.id}: ${step.label}`
                        : `Step ${step.id} is locked. Complete Step ${maxStepReached} to unlock.`
                    }
                  >
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold z-10 transition-all ${circleClass}`}
                    >
                      {isCompleted ? <Check className="w-4 h-4 stroke-[2.5]" /> : <step.icon className="w-4 h-4" />}
                    </div>
                    {/* Label */}
                    <div
                      className={`absolute top-10 w-20 sm:w-24 text-center text-[10px] leading-tight transition-colors ${labelClass}`}
                    >
                      {step.label}
                    </div>
                  </div>

                  {/* Connector Line */}
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-[2px] mx-1 sm:mx-2 transition-colors ${
                        step.id < maxStepReached ? "bg-emerald-500 dark:bg-emerald-600" : "bg-slate-200 dark:bg-slate-700"
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="space-y-6 max-w-6xl mx-auto pb-8 px-4 xl:px-0">
        {renderStepContent()}
      </div>
    </RecruitmentPageLayout>
  );
};

export default CreateRecruitmentWizard;
