import { Outlet, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { type RootState } from "../../redux/store";
import Baselayout from "./Baselayout";

const MainLayout: React.FC = () => {
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);


  // If the user is authenticated and not currently loading,
  // we redirect them away from the public routes (like "/" or "/login") 
  // directly to their dashboard.
  if (isAuthenticated && !isLoading) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Baselayout>
      <Outlet />
    </Baselayout>
  );
}

export default MainLayout;