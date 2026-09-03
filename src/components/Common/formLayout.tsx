import type { formlayout } from "../../types/formlayout";
import AppImage from "../Image/Image";

const FormLayout = ({
  title,
  subtitle,
  children,
  image,
  width = "max-w-xl",
}: formlayout) => {
  return (
    <section className="w-full px-4 pt-2 pb-8">
      <div
        className={`
          mx-auto ${width}

          ${
            image
              ? "flex overflow-hidden p-0"
              : "p-6 md:p-8"
          }

          rounded-2xl

          bg-white dark:bg-slate-900

          shadow-lg

          ring-1 ring-slate-200 dark:ring-slate-700
        `}
      >
        {image && (
          <div className="hidden md:block md:w-1/2">
            <AppImage
              src={image}
              alt="form illustration"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div
          className={`
            w-full
            ${image ? "md:w-1/2 p-6 md:p-8" : ""}
          `}
        >
          {(title || subtitle) && (
            <div className="mb-6 text-center">
              {title && (
                <h1
                  className="
                    text-2xl font-bold
                    text-blue-900 dark:text-blue-400
                    md:text-3xl
                  "
                >
                  {title}
                </h1>
              )}

              {subtitle && (
                <p
                  className="
                    mt-2 text-sm
                    text-slate-500 dark:text-slate-400
                  "
                >
                  {subtitle}
                </p>
              )}
            </div>
          )}

          <div className="space-y-5">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FormLayout;