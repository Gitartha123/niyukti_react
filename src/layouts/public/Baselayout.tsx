import Footer from "../../components/Footer/Footer";
import Navbar from "../../components/Header/Navbar";
import Topbar from "../../components/Header/Topbar";
import type { baselayout } from "../../types/baselayout";

const Baselayout = ({ children }: baselayout) => {
    return (
        <>
            <Topbar />
            <Navbar />
            <main className="min-h-screen bg-white dark:bg-slate-950">
                {children}
            </main>
            <Footer />
        </>
    )
}

export default Baselayout