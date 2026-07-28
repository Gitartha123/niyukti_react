import AppImage from "../Image/Image";
import niyukti_logo from "../../assets/images/public/logo/niyukti_logo_dark_theme.png";
import { memo } from "react";
import Clock from "../Common/Clock";
import { Home, Info, PhoneCall } from "lucide-react";

const Navbar: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-indigo-950/20 bg-gradient-to-r from-[#020024] to-[#090979] text-white shadow-lg backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5">
        {/* Logo */}
        <a href="/" className="group flex items-center shrink-0">
          <AppImage
            src={niyukti_logo}
            className="h-8 md:h-10 w-auto transition-transform duration-300 group-hover:scale-105"
            alt="Niyukti Logo"
            loading="eager"
            width=""
            height=""
          />
        </a>

        {/* Right Section */}
        <div className="flex items-center gap-2 sm:gap-6">
          {/* Mobile Navigation */}
          <nav className="md:hidden">
            <ul className="flex items-center gap-1 sm:gap-2 text-xs">
              <li>
                <a href="/" className="flex items-center gap-1 rounded px-2 py-2 hover:bg-white/10">
                  <Home className="h-3.5 w-3.5" />
                  <span className="hidden min-[380px]:inline">Home</span>
                </a>
              </li>
              <li>
                <a href="/about" className="flex items-center gap-1 rounded px-2 py-2 hover:bg-white/10">
                  <Info className="h-3.5 w-3.5" />
                  <span className="hidden min-[380px]:inline">About</span>
                </a>
              </li>
              <li>
                <a href="/contact" className="flex items-center gap-1 rounded px-2 py-2 hover:bg-white/10">
                  <PhoneCall className="h-3.5 w-3.5" />
                  <span className="hidden min-[380px]:inline">Contact</span>
                </a>
              </li>
            </ul>
          </nav>

          {/* Desktop Navigation */}
          <nav className="hidden md:block">
            <ul className="flex items-center gap-2 text-sm font-medium md:gap-4">
              <li>
                <a
                  href="/"
                  className="flex items-center gap-1.5 rounded-lg px-4 py-2 transition-all duration-200 hover:bg-white/10"
                >
                  <Home className="h-4 w-4" />
                  Home
                </a>
              </li>

              <li>
                <a
                  href="/about"
                  className="flex items-center gap-1.5 rounded-lg px-4 py-2 transition-all duration-200 hover:bg-white/10"
                >
                  <Info className="h-4 w-4" />
                  About Us
                </a>
              </li>

              <li>
                <a
                  href="/contact"
                  className="flex items-center gap-1.5 rounded-lg px-4 py-2 transition-all duration-200 hover:bg-white/10"
                >
                  <PhoneCall className="h-4 w-4" />
                  Contact Us
                </a>
              </li>
            </ul>
          </nav>

          {/* Date & Time */}
          <Clock />
        </div>
      </div>

      {/* Mobile Date & Time */}
      <div className="border-t border-white/10 md:hidden">
        <Clock isMobile />
      </div>
    </header>
  );
};

export default memo(Navbar);