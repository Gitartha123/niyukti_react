import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Step1BasicDetails from './steps/Step1BasicDetails';
// @ts-ignore - Temporary comment to trigger TS server refresh
import Step2BasicInfoMapping from './steps/Step2BasicInfoMapping';
import Step3EduQual from './steps/Step3EduQual';
import Step4DocUploads from './steps/Step4DocUploads';
import Step5ExperienceMapping from './steps/Step5ExperienceMapping';
import Step6AgeReservation from './steps/Step6AgeReservation';
import Step7AgeCutoffDate from './steps/Step7AgeCutoffDate';
import Step8Instructions from './steps/Step8Instructions';
import Step9Acknowledgement from './steps/Step9Acknowledgement';
import Step10PublishStatement from './steps/Step10PublishStatement';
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
  FileCheck,
  Megaphone,
  Check
} from "lucide-react";

// Array for all 10 wizard steps
const steps = [
  { id: 1, label: 'Recruitment details', icon: FilePlus },
  { id: 2, label: 'Personal info', icon: AlignLeft },
  { id: 3, label: 'Educational Qualification', icon: GraduationCap },
  { id: 4, label: 'Document Uploads', icon: UploadCloud },
  { id: 5, label: 'Experience Mapping', icon: Briefcase },
  { id: 6, label: 'Age for Reservation', icon: Users },
  { id: 7, label: 'Age Cut-off Date', icon: CalendarClock },
  { id: 8, label: 'Instructions', icon: Info },
  { id: 9, label: 'Acknowledgement Page', icon: FileCheck },
  { id: 10, label: 'Publish Statement', icon: Megaphone },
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

            const rawGen = String(rec.public_url_generated || '').trim();
            const rawUser = String(rec.public_url_userdefined || '').trim();
            const formattedPublicUrl = /^https?:\/\//i.test(rawGen)
              ? rawGen
              : `${window.location.origin}${
                  rawUser && !/^https?:\/\//i.test(rawUser) && rec.rid && !rawGen.includes(rawUser)
                    ? `/${rawUser.replace(/^\/+|\/+$/g, '')}/${rec.rid}`
                    : (rawGen ? (rawGen.startsWith('/') ? rawGen : `/${rawGen}`) : `/recruitment/${rec.rid}`)
                }`;

            const formattedFormData = {
              rec_id: rec.rec_id,
              rid: rec.rid,
              public_url: formattedPublicUrl,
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
            const requestedStep = stepParam ? parseInt(stepParam, 10) : NaN;
            const dbStep = Number(rec.current_step) || (isOngoing ? steps.length : 2);
            // allowedMax is strictly from DB — URL step param cannot expand access
            const allowedMax = isOngoing ? steps.length : Math.max(dbStep, 2);

            let targetStep = !isNaN(requestedStep) ? requestedStep : dbStep;
            if (isNaN(targetStep) || targetStep < 1) targetStep = 1;
            // Clamp to allowedMax so URL cannot skip past DB progress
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
  }, [recIdParam]);

  // Synchronize stepParam from URL with active step state (only within allowed steps)
  useEffect(() => {
    if (stepParam) {
      const parsed = parseInt(stepParam, 10);
      if (!isNaN(parsed) && parsed >= 1 && parsed <= steps.length) {
        setCurrentStep(parsed);
      }
    }
  }, [stepParam]);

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
      case 3:
        return (
          <Step3EduQual
            step1Data={wizardData.step1}
            initialData={wizardData.step3}
            onNext={(data) => nextStep(data, 3)}
            onBack={prevStep}
          />
        );
      case 4:
        return (
          <Step4DocUploads
            step1Data={wizardData.step1}
            initialData={wizardData.step4}
            onNext={(data) => nextStep(data, 4)}
            onBack={prevStep}
          />
        );
      case 5:
        return (
          <Step5ExperienceMapping
            step1Data={wizardData.step1}
            initialData={wizardData.step5}
            onNext={(data) => nextStep(data, 5)}
            onBack={prevStep}
          />
        );
      case 6:
        return (
          <Step6AgeReservation
            step1Data={wizardData.step1}
            initialData={wizardData.step6}
            onNext={(data) => nextStep(data, 6)}
            onBack={prevStep}
          />
        );
      case 7:
        return (
          <Step7AgeCutoffDate
            step1Data={wizardData.step1}
            initialData={wizardData.step7}
            onNext={(data) => nextStep(data, 7)}
            onBack={prevStep}
          />
        );
      case 8:
        return (
          <Step8Instructions
            step1Data={wizardData.step1}
            initialData={wizardData.step8}
            onNext={(data) => nextStep(data, 8)}
            onBack={prevStep}
          />
        );
      case 9:
        return (
          <Step9Acknowledgement
            step1Data={wizardData.step1}
            initialData={wizardData.step9}
            onNext={(data) => nextStep(data, 9)}
            onBack={prevStep}
          />
        );
      case 10:
        return (
          <Step10PublishStatement
            step1Data={wizardData.step1}
            initialData={wizardData.step10}
            onFinish={() => navigate('/recruitments')}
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
      <div className="flex flex-col lg:flex-row gap-5 items-start w-full max-w-full py-2 px-1 sm:px-2">
        {/* Main Step Content (Left, Expanded) */}
        <div className="flex-1 min-w-0 w-full order-2 lg:order-1">
          {renderStepContent()}
        </div>

        {/* Vertical Stepper Header on Extreme Right (Slim & Compact) */}
        <div className="w-full lg:w-48 shrink-0 order-1 lg:order-2 lg:sticky lg:top-6 border-l border-slate-200/60 dark:border-slate-800/60 lg:pl-3">
          <div className="flex flex-col space-y-0.5">
            {steps.map((step, index) => {
              const isActive = currentStep === step.id;
              const isCompleted = !isActive && step.id < maxStepReached;
              const isUnlocked = step.id <= maxStepReached;
              const isClickable = isUnlocked;

              let circleClass = "bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600";
              if (isActive) {
                circleClass = "bg-gradient-to-b from-[#020024] to-[#090979] text-white ring-2 ring-[#090979]/20 shadow-sm";
              } else if (isCompleted) {
                circleClass = "bg-emerald-600 text-white hover:bg-emerald-700 ring-2 ring-emerald-500/20";
              } else if (isUnlocked) {
                circleClass = "bg-[#090979]/10 text-[#090979] border border-[#090979]/30 hover:bg-[#090979]/20 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-700";
              }

              let labelClass = "text-slate-400 dark:text-slate-500 text-xs";
              if (isActive) {
                labelClass = "text-[#090979] dark:text-indigo-400 font-bold text-xs";
              } else if (isCompleted) {
                labelClass = "text-emerald-700 dark:text-emerald-400 font-semibold text-xs";
              } else if (isUnlocked) {
                labelClass = "text-slate-700 dark:text-slate-300 font-medium text-xs";
              }

              return (
                <React.Fragment key={step.id}>
                  {/* Step Item Row */}
                  <div
                    className={`flex items-center gap-2.5 py-1 px-1.5 rounded-md transition-all ${
                      isClickable ? "cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/60" : "cursor-not-allowed opacity-50 select-none"
                    }`}
                    onClick={() => isClickable && handleStepClick(step.id)}
                    title={
                      isClickable
                        ? `Go to Step ${step.id}: ${step.label}`
                        : `Step ${step.id} is locked.`
                    }
                  >
                    <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold shrink-0 transition-all ${circleClass}`}>
                      {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : <step.icon className="w-3.5 h-3.5" />}
                    </div>
                    <div className={`leading-tight truncate transition-colors ${labelClass}`}>
                      {step.label}
                    </div>
                  </div>

                  {/* Vertical Connector Line */}
                  {index < steps.length - 1 && (
                    <div className="pl-[0.95rem]">
                      <div
                        className={`w-[2px] h-2.5 transition-colors ${
                          step.id < maxStepReached ? "bg-emerald-500 dark:bg-emerald-600" : "bg-slate-200 dark:bg-slate-700"
                        }`}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </RecruitmentPageLayout>
  );

};

export default CreateRecruitmentWizard;
