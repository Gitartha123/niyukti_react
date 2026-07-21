
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import Home from "../pages/Home/Home";


const AppRoutes: React.FC = () => {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public Routes */}
                <Route path="/" element={<MainLayout />}>
                    <Route
                        index
                        element={<Home />}
                    />
                </Route>


            </Routes>
        </BrowserRouter>
    )
}

export default AppRoutes;