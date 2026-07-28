import React, { memo } from "react";
import { PlusCircle, FileSignature, Users, ShieldCheck } from "lucide-react";

const actions = [
  {
    name: "New Onboarding",
    href: "/onboarding/approve",
    icon: <PlusCircle className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />,
    bgColor: "bg-indigo-50 dark:bg-indigo-500/10",
    hoverColor: "hover:bg-indigo-100 dark:hover:bg-indigo-500/20",
  },
  {
    name: "Edit Master Data",
    href: "/master-data/edit-input",
    icon: <FileSignature className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
    bgColor: "bg-blue-50 dark:bg-blue-500/10",
    hoverColor: "hover:bg-blue-100 dark:hover:bg-blue-500/20",
  },
  {
    name: "Manage Users",
    href: "/users/levels",
    icon: <Users className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
    bgColor: "bg-emerald-50 dark:bg-emerald-500/10",
    hoverColor: "hover:bg-emerald-100 dark:hover:bg-emerald-500/20",
  },
  {
    name: "Auth Matrix",
    href: "/auth-matrix/urls",
    icon: <ShieldCheck className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
    bgColor: "bg-amber-50 dark:bg-amber-500/10",
    hoverColor: "hover:bg-amber-100 dark:hover:bg-amber-500/20",
  },
];

const QuickActions: React.FC = () => {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-gray-100 dark:border-slate-800">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-6">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-4">
        {actions.map((action) => (
          <a
            key={action.name}
            href={action.href}
            className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-200 text-center group ${action.bgColor} ${action.hoverColor}`}
          >
            <div className="mb-3 rounded-full bg-white dark:bg-slate-800 p-3 shadow-sm transition-transform duration-200 group-hover:scale-110">
              {action.icon}
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-slate-300 group-hover:text-gray-900 dark:group-hover:text-white">
              {action.name}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};

export default memo(QuickActions);
