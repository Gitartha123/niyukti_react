import React, { type ReactNode } from "react";
import TableLoader from "../../Common/TableLoader";

interface UserManagementPageLayoutProps {
  title: string;
  isLoading: boolean;
  children: ReactNode;
}

const UserManagementPageLayout: React.FC<UserManagementPageLayoutProps> = ({
  title,
  isLoading,
  children,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{title}</h1>
      </div>

      {isLoading ? (
        <TableLoader />
      ) : (
        children
      )}
    </div>
  );
};

export default UserManagementPageLayout;
