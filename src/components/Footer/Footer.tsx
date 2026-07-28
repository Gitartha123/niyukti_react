import nicLogo from "../../assets/images/public/logo/nic-footer-logo.png";
import AppImage from "../Image/Image";
import {memo} from "react"

const Footer = () => {
  return (
    <footer className="w-full border-t border-slate-800 bg-gradient-to-r from-[#020024] to-[#090979] text-slate-300">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-4 md:flex-row">
        {/* Left */}
        <div className="flex items-center gap-3">
          <AppImage
            src={nicLogo}
            alt="NIC Logo"
            className="h-10 w-auto object-contain"
            loading="eager"
          />

          <div className="text-sm">
            <p className="font-semibold text-slate-100">
              Designed &amp; Developed by
            </p>

            <a
              href="https://assam.nic.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-300 transition-colors hover:text-amber-400"
            >
              NIC, Assam State Centre
            </a>
          </div>
        </div>

        {/* Right */}
        <div className="text-center text-xs text-slate-400 md:text-right">
          <p>© {new Date().getFullYear()} Government of Assam.</p>
          <p>All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default memo(Footer);