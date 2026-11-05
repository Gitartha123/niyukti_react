import React, { memo } from "react";
import { Link, useNavigate } from "react-router-dom";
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
  ArrowRight
} from "lucide-react";
import Button from "../../../components/Button/Button";
import RecruitmentPageLayout from "../../../components/DashboardModules/Recruitment/RecruitmentPageLayout";

const steps = [
  {
    id: 1,
    title: "Enter New Recruitment Details",
    description: "Any New Recruitment can be configured from here",
    icon: <FilePlus className="h-5 w-5" />,
    link: "#"
  },
  {
    id: 2,
    title: "Basic Information fields mapping",
    description: "The basic information Section in the application form can be configured from here",
    icon: <AlignLeft className="h-5 w-5" />,
    link: "#"
  },
  {
    id: 3,
    title: "Educational Qualification mapping",
    description: "The Educational Qualification Section in the application form can be configured from here",
    icon: <GraduationCap className="h-5 w-5" />,
    link: "#"
  },
  {
    id: 4,
    title: "Document upload fields mapping",
    description: "The Document Uploads Section in the application form can be configured from here",
    icon: <UploadCloud className="h-5 w-5" />,
    link: "#"
  },
  {
    id: 5,
    title: "Candidate experience mapping",
    description: "The Candidate Experience Entry Section in the application form can be configured from here",
    icon: <Briefcase className="h-5 w-5" />,
    link: "#"
  },
  {
    id: 6,
    title: "Age for reservation categories",
    description: "The upper and lower age limit for each reservation category can be configured from here",
    icon: <Users className="h-5 w-5" />,
    link: "#"
  },
  {
    id: 7,
    title: "Configuring the age cut off date",
    description: "The age cut off date for the recruitment can be configured from here",
    icon: <CalendarClock className="h-5 w-5" />,
    link: "#"
  },
  {
    id: 8,
    title: "Instruction page for recruitment",
    description: "The instruction page of the recruitment can be configured from here",
    icon: <Info className="h-5 w-5" />,
    link: "#"
  },
  {
    id: 9,
    title: "Acknowledgement page for recruitment",
    description: "The acknowledgement page and submission receipt can be configured from here",
    icon: <FileCheck className="h-5 w-5" />,
    link: "#"
  }
];

const NewRecruitment: React.FC = () => {
  const navigate = useNavigate();

  return (
    <RecruitmentPageLayout 
      title="Create New Recruitment"
      subtitle="To create a new recruitment, please complete the following steps in order."
    >
      <div className="space-y-8 max-w-4xl mx-auto pb-6">

      {/* Steps List */}
      <div className="flex flex-col border border-gray-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
        {steps.map((step, index) => (
          <Link 
            key={step.id} 
            to={step.link}
            className={`flex items-center p-4 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors ${
              index !== steps.length - 1 ? 'border-b border-gray-200 dark:border-slate-800' : ''
            }`}
          >
            {/* Simple Step Number */}
            <div className="flex-shrink-0 w-8 text-center text-sm font-semibold text-gray-500 dark:text-slate-400 mr-2">
              {step.id}.
            </div>

            {/* Simple Icon */}
            <div className="flex-shrink-0 text-gray-400 dark:text-slate-500 mr-4">
              {step.icon}
            </div>
            
            {/* Content */}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-gray-800 dark:text-white truncate">
                {step.title}
              </h3>
              <p className="text-xs text-gray-500 dark:text-slate-400 truncate mt-0.5">
                {step.description}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Button */}
      <div className="flex justify-center mt-6">
        <Button 
          className="flex items-center gap-2 group px-6 py-2.5"
          onClick={() => navigate('/recruitments/create')}
        >
          Get Started
          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
      </div>
    </RecruitmentPageLayout>
  );
};

export default memo(NewRecruitment);
