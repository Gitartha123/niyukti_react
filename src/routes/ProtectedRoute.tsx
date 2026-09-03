import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation, matchPath } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { type RootState } from '../redux/store';
import PageLoader from '../components/Common/pageLoader'; // Using the existing loader

interface ProtectedRouteProps {
  allowedRoles?: number[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);
  const location = useLocation();

  const [hasShownToast, setHasShownToast] = React.useState(false);

  // Authorize based on permitted routes if present
  const isDashboard = location.pathname === '/dashboard';
  const isPermitted = user && user.permitted_routes
    ? user.permitted_routes.some(pattern => matchPath({ path: pattern, end: true }, location.pathname) !== null)
    : false;
  
  const shouldBlock = user && user.permitted_routes && !isDashboard && !isPermitted;

  useEffect(() => {
    if (shouldBlock && !hasShownToast) {
      import('react-toastify').then(({ toast }) => {
        toast.error("You are unauthorised to access this route");
      });
      setHasShownToast(true);
    }
  }, [shouldBlock, hasShownToast]);

  useEffect(() => {
    setHasShownToast(false);
  }, [location.pathname]);

  if (isLoading) {
    return <PageLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (shouldBlock) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
