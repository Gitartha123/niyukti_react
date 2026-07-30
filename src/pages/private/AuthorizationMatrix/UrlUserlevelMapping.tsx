import React from "react";
import AuthorizationMatrixPageLayout from "../../../components/DashboardModules/AuthorizationMatrix/AuthorizationMatrixPageLayout";

const UrlUserlevelMapping: React.FC = () => {
  return (
    <AuthorizationMatrixPageLayout title="URL-Userlevel Mapping" isLoading={false}>
      {/* Content for URL-Userlevel Mapping will go here */}
      <div className="p-8 text-center text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
        <p>Mapping interface coming soon...</p>
      </div>
    </AuthorizationMatrixPageLayout>
  );
};

export default UrlUserlevelMapping;
