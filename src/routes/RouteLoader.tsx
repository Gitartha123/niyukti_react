import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import PageLoader from "../components/Common/pageLoader";


const RouteLoader = ({ children }: { children: React.ReactNode }) => {

  const location = useLocation();

  const [loading, setLoading] = useState(false);


  useEffect(() => {

    setLoading(true);

    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);


    return () => clearTimeout(timer);

  }, [location.pathname]);


  return (
    <>
      {loading && <PageLoader />}

      {children}
    </>
  );
};

export default RouteLoader;