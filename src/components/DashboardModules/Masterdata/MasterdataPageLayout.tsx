import React, { type ReactNode } from "react";
import TableLoader from "../../Common/TableLoader";

interface MasterdataPageLayoutProps {
  title?: string;
  isLoading: boolean;
  headerAction?: ReactNode;
  children: ReactNode;
}

const MasterdataPageLayout: React.FC<MasterdataPageLayoutProps> = ({
  title,
  isLoading,
  headerAction,
  children,
}) => {
  return (
    <div className="space-y-6">
      {(title || headerAction) && (
        <div className="flex items-center justify-between">
          {title && <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{title}</h1>}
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

export default MasterdataPageLayout;
