import React, { type ReactNode } from "react";
import TableLoader from "../../Common/TableLoader";

interface RecruitmentPageLayoutProps {
  title?: string;
  subtitle?: string;
  isLoading?: boolean;
  headerAction?: ReactNode;
  children: ReactNode;
}

const RecruitmentPageLayout: React.FC<RecruitmentPageLayoutProps> = ({
  title,
  subtitle,
  isLoading = false,
  headerAction,
  children,
}) => {
  return (
    <div className="space-y-6">
      {(title || subtitle || headerAction) && (
        <div className="flex items-center justify-between">
          <div>
            {title && <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{title}</h1>}
            {subtitle && <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}

      {isLoading ? (
        <TableLoader />
      ) : (
        children
      )}
    </div>
  );
};

export default RecruitmentPageLayout;
