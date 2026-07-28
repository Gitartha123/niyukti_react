
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import MainLayout from "../layouts/public/MainLayout";
import Home from "../pages/public/Home";
import RouteLoader from "./RouteLoader";
import PageLoader from "../components/Common/pageLoader";
import Registration from "../pages/public/Registration";
import DashboardLayout from "../layouts/private/DashboardLayout";
const Login = lazy(() => import("../pages/public/Login"));
const Dashboard = lazy(() => import("../pages/private/Dashboard"));

const AppRoutes: React.FC = () => {
    return (
        <BrowserRouter>
            <RouteLoader>
                <Suspense fallback={<PageLoader />}>
                    <Routes>

                        {/* Public Routes */}
                        <Route path="/" element={<MainLayout />}>
                            <Route
                                index
                                element={<Home />}
                            />

                            <Route path='/login'
                                element={<Login />}
                            />

                            <Route path="/registration"
                              element={<Registration/>}
                              />

                        </Route>

                        {/* Private Routes */}
                        <Route element={<DashboardLayout />}>
                            <Route path="/dashboard" element={<Dashboard />} />
                        </Route>
                    </Routes>
                </Suspense>
            </RouteLoader>

        </BrowserRouter>
    )
}

export default AppRoutes;