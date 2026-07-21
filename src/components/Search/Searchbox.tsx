import { Search } from "lucide-react";

const Searchbox = () => {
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
            </p>
          </div>


          {/* Search */}
          <div className="flex flex-1 flex-col gap-3 md:flex-row lg:max-w-3xl">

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
                placeholder="Looking for something specific..."
                className="
                  h-14 w-full
                  rounded-xl
                  border border-slate-300 dark:border-slate-700

                  bg-slate-50 dark:bg-slate-800

                  pl-12 pr-4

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

            </div>


            <button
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


          </div>

        </div>
      </div>
    </section>
  );
};

export default Searchbox;