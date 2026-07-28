import { memo } from "react";
import { Loader2 } from "lucide-react";
import AppImage from "../Image/Image";
import logo from "../../assets/images/public/logo/niyukti_logo_light_theme.png";

const PageLoader = () => {
  return (
    <div
      className="
        fixed inset-0 z-[9999]
        flex items-center justify-center
        bg-white dark:bg-slate-950
      "
    >
      <div className="flex flex-col items-center">

        <AppImage
          src={logo}
          alt="Government Recruitment Portal"
          className="mb-6 h-24 w-auto object-contain"
        />

        <Loader2
          className="
            h-10 w-10
            animate-spin
            text-blue-600
          "
        />

        <p className="mt-4 text-lg font-medium text-slate-700 dark:text-slate-300">
          Loading...
        </p>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Please wait while we load the portal.
        </p>

      </div>
    </div>
  );
};

export default memo(PageLoader);