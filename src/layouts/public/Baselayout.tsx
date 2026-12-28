import Footer from "../../components/Footer/Footer";
import Navbar from "../../components/Header/Navbar";
import Topbar from "../../components/Header/Topbar";
import type { baselayout } from "../../types/baselayout";

const Baselayout = ({ children }: baselayout) => {
    return (
        <div className="flex min-h-screen flex-col">
            <Topbar />
            <Navbar />
            <main className="flex-1 bg-white dark:bg-slate-950">
                {children}
            </main>
            <Footer />
        </div>
    )
}

export default Baselayout