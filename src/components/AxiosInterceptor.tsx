import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { axiosInstance } from '../api/apiClient';

interface AxiosInterceptorProps {
  children: React.ReactNode;
}

const AxiosInterceptor: React.FC<AxiosInterceptorProps> = ({ children }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const responseInterceptor = axiosInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response) {
          const status = error.response.status;
          const reqUrl = String(error.config?.url || "");
          const isPublicOrSessionCheck =
            reqUrl.includes("/auth/me") || reqUrl.includes("/public/");
          if (status === 401 && !isPublicOrSessionCheck) {
            console.error("Unauthorized access - redirecting to login");
            navigate('/login');
          } else if (status === 403 && !isPublicOrSessionCheck) {
            console.error("Forbidden access - redirecting to unauthorized");
            navigate('/unauthorized');
          } else if (status >= 500) {
            console.error("Server Error:", error.response.data);
            toast.error("An unexpected server error occurred. Please try again later.");
          }
        }
        return Promise.reject(error);
      }
    );

    // Cleanup interceptor on unmount
    return () => {
      axiosInstance.interceptors.response.eject(responseInterceptor);
    };
  }, [navigate]);

  return <>{children}</>;
};

export default AxiosInterceptor;
