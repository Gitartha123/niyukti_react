import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import MainLayout from "../layouts/public/MainLayout";
import Baselayout from "../layouts/public/Baselayout";
import Home from "../pages/public/Home";
import RouteLoader from "./RouteLoader";
import PageLoader from "../components/Common/pageLoader";
import AxiosInterceptor from "../components/AxiosInterceptor";
import ErrorBoundary from "../components/Common/ErrorBoundary";

const Registration = lazy(() => import("../pages/public/Registration"));
import DashboardLayout from "../layouts/private/DashboardLayout";
const ManageOnboard = lazy(() => import("../pages/private/Onboarding/ManageOnboard"));
const ViewOnboarded = lazy(() => import("../pages/private/Onboarding/ViewOnboarded"));
const AddOffice = lazy(() => import("../pages/private/Onboarding/AddOffice"));
const ManageRecruitments = lazy(() => import("../pages/private/Recruitment/ManageRecruitments"));
const NewRecruitment = lazy(() => import("../pages/private/Recruitment/NewRecruitment"));
const CreateRecruitmentWizard = lazy(() => import("../pages/private/Recruitment/CreateRecruitmentWizard"));
const ManageAppInputField = lazy(() => import("../pages/private/Masterdata/ManageAppInputField"));
const EditAppInputField = lazy(() => import("../pages/private/Masterdata/EditAppInputField"));
const ManageQualification = lazy(() => import("../pages/private/Masterdata/ManageQualification"));
const AddQualification = lazy(() => import("../pages/private/Masterdata/AddQualification"));
const Managedocuments = lazy(() => import("../pages/private/Masterdata/Managedocuments"));
const AddDocument = lazy(() => import("../pages/private/Masterdata/AddDocument"));
const ManageReservationCategory = lazy(() => import("../pages/private/Masterdata/ManageReservationCategory"));
const AddReservationCategory = lazy(() => import("../pages/private/Masterdata/AddReservationCategory"));
const ManageRejectionGround = lazy(() => import("../pages/private/Masterdata/ManageRejectionGround"));
const AddRejectionGround = lazy(() => import("../pages/private/Masterdata/AddRejectionGround"));
const AuditTrail = lazy(() => import("../pages/private/UserManagement/AuditTrail"));
const ManageUserLevel = lazy(() => import("../pages/private/UserManagement/ManageUserLevel"));
const AddUserLevel = lazy(() => import("../pages/private/UserManagement/AddUserLevel"));
const ManageDepartmentUser = lazy(() => import("../pages/private/UserManagement/ManageDepartmentUser"));
const AddDepartmentUser = lazy(() => import("../pages/private/UserManagement/AddDepartmentUser"));
const ManageMenus = lazy(() => import("../pages/private/AuthorizationMatrix/ManageMenus"));
const AddMenu = lazy(() => import("../pages/private/AuthorizationMatrix/AddMenu"));
const ManageMenuItems = lazy(() => import("../pages/private/AuthorizationMatrix/ManageMenuItems"));
const AddMenuItem = lazy(() => import("../pages/private/AuthorizationMatrix/AddMenuItem"));
const ManageAuthRoutes = lazy(() => import("../pages/private/AuthorizationMatrix/ManageAuthRoutes"));
const AddAuthRoute = lazy(() => import("../pages/private/AuthorizationMatrix/AddAuthRoute"));
const AssignRoutePermissions = lazy(() => import("../pages/private/AuthorizationMatrix/AssignRoutePermissions"));
const Login = lazy(() => import("../pages/public/Login"));
const Unauthorized = lazy(() => import("../pages/public/Unauthorized"));
const PublicRecruitmentPage = lazy(() => import("../pages/public/PublicRecruitmentPage"));
const CandidateApplyWizard = lazy(() => import("../pages/public/Candidate/CandidateApplyWizard"));
const CandidateLookupPage = lazy(() => import("../pages/public/Candidate/CandidateLookupPage"));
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

                                {/* Public Recruitment & Candidate Pages (accessible whether logged in or not) */}
                                <Route
                                    path="/:slug/:rid/apply"
                                    element={
                                        <Baselayout>
                                            <CandidateApplyWizard />
                                        </Baselayout>
                                    }
                                />
                                <Route
                                    path="/:slug/:rid/resume"
                                    element={
                                        <Baselayout>
                                            <CandidateLookupPage mode="resume" />
                                        </Baselayout>
                                    }
                                />
                                <Route
                                    path="/:slug/:rid/print"
                                    element={
                                        <Baselayout>
                                            <CandidateLookupPage mode="print" />
                                        </Baselayout>
                                    }
                                />
                                <Route
                                    path="/:slug/:rid/admit"
                                    element={
                                        <Baselayout>
                                            <CandidateLookupPage mode="admit" />
                                        </Baselayout>
                                    }
                                />
                                <Route
                                    path="/:slug/:rid"
                                    element={
                                        <Baselayout>
                                            <PublicRecruitmentPage />
                                        </Baselayout>
                                    }
                                />
                                <Route
                                    path="/:rid"
                                    element={
                                        <Baselayout>
                                            <PublicRecruitmentPage />
                                        </Baselayout>
                                    }
                                />

                                {/* Private Routes */}
                                <Route element={<ProtectedRoute />}>
                                    <Route element={<DashboardLayout />}>
                                        <Route path="/dashboard" element={<Dashboard />} />
                                        <Route path="/onboarding/approve" element={<ManageOnboard />} />
                                        <Route path="/onboarding/view" element={<ViewOnboarded />} />
                                        <Route path="/onboarding/add" element={<AddOffice />} />
                                        <Route path="/recruitments" element={<ManageRecruitments />} />
                                        <Route path="/recruitments/new" element={<NewRecruitment />} />
                                        <Route path="/recruitments/create" element={<CreateRecruitmentWizard />} />
                                        <Route path="/master-data/edit-input" element={<ManageAppInputField />} />
                                        <Route path="/master-data/edit-input/edit/:id" element={<EditAppInputField />} />
                                        <Route path="/master-data/qualifications" element={<ManageQualification />} />
                                        <Route path="/master-data/qualifications/add" element={<AddQualification />} />
                                        <Route path="/master-data/qualifications/edit/:id" element={<AddQualification />} />
                                        <Route path="/master-data/documents" element={<Managedocuments />} />
                                        <Route path="/master-data/documents/add" element={<AddDocument />} />
                                        <Route path="/master-data/documents/edit/:id" element={<AddDocument />} />
                                        <Route path="/master-data/reservation" element={<ManageReservationCategory />} />
                                        <Route path="/master-data/reservation/add" element={<AddReservationCategory />} />
                                        <Route path="/master-data/reservation/edit/:id" element={<AddReservationCategory />} />
                                        <Route path="/master-data/rejection" element={<ManageRejectionGround />} />
                                        <Route path="/master-data/rejection/add" element={<AddRejectionGround />} />
                                        <Route path="/master-data/rejection/edit/:id" element={<AddRejectionGround />} />
                                        <Route path="/users/audit-trail" element={<AuditTrail />} />
                                        <Route path="/users/levels" element={<ManageUserLevel />} />
                                        <Route path="/users/levels/add" element={<AddUserLevel />} />
                                        <Route path="/users/levels/edit/:id" element={<AddUserLevel />} />
                                        <Route path="/users/department" element={<ManageDepartmentUser />} />
                                        <Route path="/users/department/add" element={<AddDepartmentUser />} />
                                        <Route path="/users/department/edit/:id" element={<AddDepartmentUser />} />
                                        <Route path="/auth-matrix/menus" element={<ManageMenus />} />
                                        <Route path="/auth-matrix/menus/add" element={<AddMenu />} />
                                        <Route path="/auth-matrix/menus/edit/:id" element={<AddMenu />} />
                                        <Route path="/auth-matrix/menu-items" element={<ManageMenuItems />} />
                                        <Route path="/auth-matrix/menu-items/add" element={<AddMenuItem />} />
                                        <Route path="/auth-matrix/menu-items/edit/:id" element={<AddMenuItem />} />

                                        <Route path="/auth-matrix/routes" element={<ManageAuthRoutes />} />
                                        <Route path="/auth-matrix/routes/add" element={<AddAuthRoute />} />
                                        <Route path="/auth-matrix/routes/edit/:id" element={<AddAuthRoute />} />
                                        <Route path="/auth-matrix/route-permissions" element={<AssignRoutePermissions />} />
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
