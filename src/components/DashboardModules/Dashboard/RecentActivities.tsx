import React, { memo } from "react";
import { CheckCircle2, Clock, UserPlus, FileText } from "lucide-react";

const activities = [
  {
    id: 1,
    content: "New office onboarded",
    target: "Revenue Department",
    date: "2 hours ago",
    icon: <UserPlus className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />,
    iconBg: "bg-emerald-100 dark:bg-emerald-500/20",
  },
  {
    id: 2,
    content: "Recruitment drive initiated",
    target: "Junior Assistants",
    date: "4 hours ago",
    icon: <FileText className="h-4 w-4 text-blue-500 dark:text-blue-400" />,
    iconBg: "bg-blue-100 dark:bg-blue-500/20",
  },
  {
    id: 3,
    content: "Application reviewed",
    target: "PWD Department",
    date: "1 day ago",
    icon: <CheckCircle2 className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />,
    iconBg: "bg-indigo-100 dark:bg-indigo-500/20",
  },
  {
    id: 4,
    content: "Pending approval for",
    target: "Health Services",
    date: "2 days ago",
    icon: <Clock className="h-4 w-4 text-amber-500 dark:text-amber-400" />,
    iconBg: "bg-amber-100 dark:bg-amber-500/20",
  },
];

const RecentActivities: React.FC = () => {
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-gray-100 dark:border-slate-800">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-6">Recent Activities</h3>
      <div className="flow-root">
        <ul role="list" className="-mb-8">
          {activities.map((activity, activityIdx) => (
            <li key={activity.id}>
              <div className="relative pb-8">
                {activityIdx !== activities.length - 1 ? (
                  <span
                    className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-slate-700"
                    aria-hidden="true"
                  />
                ) : null}
                <div className="relative flex space-x-3">
                  <div>
                    <span
                      className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white dark:ring-slate-900 ${activity.iconBg}`}
                    >
                      {activity.icon}
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-slate-400">
                        {activity.content}{" "}
                        <span className="font-medium text-gray-900 dark:text-slate-100">
                          {activity.target}
                        </span>
                      </p>
                    </div>
                    <div className="whitespace-nowrap text-right text-xs text-gray-500 dark:text-slate-400">
                      {activity.date}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default memo(RecentActivities);
