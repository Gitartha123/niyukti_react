import { Outlet } from "react-router-dom";
import Topbar from "../components/Header/Topbar";
import Navbar from "../components/Header/Navbar";


const  MainLayout: React.FC = ()=> {
  return (
    <>
      <Topbar/>
      <Navbar/>
      <main className="min-h-screen bg-white dark:bg-slate-950">
        <Outlet />
      </main>
    </>
  );
}

export default MainLayout;