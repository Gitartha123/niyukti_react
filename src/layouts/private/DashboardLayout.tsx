import { Outlet } from "react-router-dom";
import PrivateBaseLayout from "./PrivateBaseLayout";

const DashboardLayout: React.FC = () => {
  return (
    <PrivateBaseLayout>
        <Outlet />
    </PrivateBaseLayout>
  );
}

export default DashboardLayout;
