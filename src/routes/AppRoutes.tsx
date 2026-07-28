
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import MainLayout from "../layouts/public/MainLayout";
import Home from "../pages/public/Home";
import RouteLoader from "./RouteLoader";
import PageLoader from "../components/Common/pageLoader";
const Registration = lazy(() => import("../pages/public/Registration"));
import DashboardLayout from "../layouts/private/DashboardLayout";
const ManageOnboard = lazy(() => import("../pages/private/Onboarding/ManageOnboard"));
const ViewOnboarded = lazy(() => import("../pages/private/Onboarding/ViewOnboarded"));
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
                                element={<Registration />}
                            />

                        </Route>

                        {/* Private Routes */}
                        <Route element={<DashboardLayout />}>
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/onboarding/approve" element={<ManageOnboard />} />
                            <Route path="/onboarding/view" element={<ViewOnboarded />} />
                        </Route>
                    </Routes>
                </Suspense>
            </RouteLoader>

        </BrowserRouter>
    )
}

export default AppRoutes;