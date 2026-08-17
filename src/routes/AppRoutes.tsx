import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import MainLayout from "../layouts/public/MainLayout";
import Home from "../pages/public/Home";
import RouteLoader from "./RouteLoader";
import PageLoader from "../components/Common/pageLoader";
import AxiosInterceptor from "../components/AxiosInterceptor";
import ErrorBoundary from "../components/Common/ErrorBoundary";

const Registration = lazy(() => import("../pages/public/Registration"));
import DashboardLayout from "../layouts/private/DashboardLayout";
const ManageOnboard = lazy(() => import("../pages/private/Onboarding/ManageOnboard"));
const ViewOnboarded = lazy(() => import("../pages/private/Onboarding/ViewOnboarded"));
const ManageAppInputField = lazy(() => import("../pages/private/Masterdata/ManageAppInputField"));
const ManageQualification = lazy(() => import("../pages/private/Masterdata/ManageQualification"));
const Managedocuments = lazy(() => import("../pages/private/Masterdata/Managedocuments"));
const ManageReservationCategory = lazy(() => import("../pages/private/Masterdata/ManageReservationCategory"));
const ManageRejectionGround = lazy(() => import("../pages/private/Masterdata/ManageRejectionGround"));
const AuditTrail = lazy(() => import("../pages/private/UserManagement/AuditTrail"));
const ManageUserLevel = lazy(() => import("../pages/private/UserManagement/ManageUserLevel"));
const ManageDepartmentUser = lazy(() => import("../pages/private/UserManagement/ManageDepartmentUser"));
const ManageUrls = lazy(() => import("../pages/private/AuthorizationMatrix/ManageUrls"));
const AddUrl = lazy(() => import("../pages/private/AuthorizationMatrix/AddUrl"));
const UrlUserlevelMapping = lazy(() => import("../pages/private/AuthorizationMatrix/UrlUserlevelMapping"));
const Login = lazy(() => import("../pages/public/Login"));
const Unauthorized = lazy(() => import("../pages/public/Unauthorized"));
const Dashboard = lazy(() => import("../pages/private/Dashboard"));
import ProtectedRoute from "./ProtectedRoute";

const AppRoutes: React.FC = () => {
    return (
        <BrowserRouter>
            <AxiosInterceptor>
                <RouteLoader>
                    <ErrorBoundary>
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
                                    <Route path="/unauthorized"
                                        element={<Unauthorized />}
                                    />
                                </Route>

                                {/* Private Routes */}
                                <Route element={<ProtectedRoute allowedRoles={[0]} />}>
                                    <Route element={<DashboardLayout />}>
                                        <Route path="/dashboard" element={<Dashboard />} />
                                        <Route path="/onboarding/approve" element={<ManageOnboard />} />
                                        <Route path="/onboarding/view" element={<ViewOnboarded />} />
                                        <Route path="/master-data/edit-input" element={<ManageAppInputField />} />
                                        <Route path="/master-data/qualifications" element={<ManageQualification />} />
                                        <Route path="/master-data/documents" element={<Managedocuments />} />
                                        <Route path="/master-data/reservation" element={<ManageReservationCategory />} />
                                        <Route path="/master-data/rejection" element={<ManageRejectionGround />} />
                                        <Route path="/users/audit-trail" element={<AuditTrail />} />
                                        <Route path="/users/levels" element={<ManageUserLevel />} />
                                        <Route path="/users/department" element={<ManageDepartmentUser />} />
                                        <Route path="/auth-matrix/urls" element={<ManageUrls />} />
                                        <Route path="/auth-matrix/urls/add" element={<AddUrl />} />
                                        <Route path="/auth-matrix/mapping" element={<UrlUserlevelMapping />} />
                                    </Route>
                                </Route>
                            </Routes>
                        </Suspense>
                    </ErrorBoundary>
                </RouteLoader>
            </AxiosInterceptor>
        </BrowserRouter>
    )
}

export default AppRoutes;