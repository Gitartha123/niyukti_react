import { Search, X } from "lucide-react";

interface SearchboxProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  onClear?: () => void;
  totalResults?: number;
}

const Searchbox: React.FC<SearchboxProps> = ({
  value,
  onChange,
  onSearch,
  onClear,
  totalResults,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <section className="w-full px-4 py-8">
      <div
        className="
          mx-auto max-w-7xl
          rounded-2xl
          bg-white dark:bg-slate-900
          p-6
          shadow-lg
          ring-1 ring-slate-200 dark:ring-slate-700
        "
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Heading */}
          <div className="lg:max-w-sm">
            <h2
              className="
                text-2xl font-bold
                text-blue-900 dark:text-blue-400
                md:text-3xl
              "
            >
              Current Opportunities
            </h2>

            <p
              className="
                mt-2 text-sm
                text-slate-500 dark:text-slate-400
              "
            >
              Search for the latest government recruitment notifications.
              {typeof totalResults === "number" && (
                <span className="ml-1 font-semibold text-blue-900 dark:text-blue-300">
                  ({totalResults} published)
                </span>
              )}
            </p>
          </div>

          {/* Search */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-1 flex-col gap-3 md:flex-row lg:max-w-3xl"
          >
            <div className="relative flex-1">
              <Search
                size={20}
                className="
                  absolute left-4 top-1/2
                  -translate-y-1/2
                  text-slate-400 dark:text-slate-500
                "
              />

              <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Search by post, department, order no., or location..."
                className="
                  h-14 w-full
                  rounded-xl
                  border border-slate-300 dark:border-slate-700
                  bg-slate-50 dark:bg-slate-800
                  pl-12 pr-10
                  text-slate-700 dark:text-slate-100
                  outline-none
                  transition-all duration-300
                  placeholder:text-slate-400
                  dark:placeholder:text-slate-500
                  focus:border-blue-700
                  focus:bg-white dark:focus:bg-slate-900
                  focus:ring-4
                  focus:ring-blue-100
                  dark:focus:ring-blue-900/40
                "
              />

              {value && (
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    onClear?.();
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="
                h-14
                rounded-xl
                bg-blue-900 dark:bg-blue-700
                px-8
                font-semibold
                text-white
                shadow-md
                transition-all duration-300
                hover:bg-blue-800
                dark:hover:bg-blue-600
                hover:shadow-lg
                active:scale-95
              "
            >
              Search
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Searchbox;
