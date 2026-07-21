import AppImage from "../Image/Image";
import niyukti_logo from "../../assets/images/public/logo/niyukti_logo_dark_theme.png";

const Navbar: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-indigo-950/20 bg-gradient-to-r from-[#020024] to-[#090979] text-white shadow-lg backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5">
        {/* Logo */}
        <a href="/" className="group flex items-center">
          <AppImage
            src={niyukti_logo}
            className="h-10 w-auto transition-transform duration-300 group-hover:scale-105"
            alt="Niyukti Logo"
            loading="eager"
            width=""
            height=""
          />
        </a>

        {/* Navigation */}
        <nav>
          <ul className="flex items-center gap-2 text-sm font-medium md:gap-4">
            <li>
              <a
                href="/"
                className="rounded-lg px-4 py-2 transition-all duration-200 hover:bg-white/10"
              >
                Home
              </a>
            </li>

            <li>
              <a
                href="/about"
                className="rounded-lg px-4 py-2 transition-all duration-200 hover:bg-white/10"
              >
                About Us
              </a>
            </li>

            <li>
              <a
                href="/contact"
                className="rounded-lg px-4 py-2 transition-all duration-200 hover:bg-white/10"
              >
                Contact Us
              </a>
            </li>

            <li className="ml-2">
              <a
                href="/login"
                className="rounded-lg bg-white px-5 py-2.5 font-semibold text-[#0C0662] shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-100 hover:shadow-lg"
              >
                Login
              </a>
            </li>

             <li className="ml-2">
              <a
                href="/login"
                className="rounded-lg bg-orange-400 px-5 py-2.5 font-semibold text-[#0C0662] shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-100 hover:shadow-lg"
              >
                Register
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;