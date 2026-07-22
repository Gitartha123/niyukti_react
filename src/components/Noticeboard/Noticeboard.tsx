import {
    Building2,
    CalendarDays,
    Clock3,
    Filter,
} from "lucide-react";

import type { Recruitment } from "../../types/recruitment";

interface Props {
    dummyRecruitments: Recruitment[];
}


const NoticeBoard = ({dummyRecruitments}:Props) => {
    return (
        <section className="w-full">
            <div className="mx-auto max-w-7xl">
                <div className="grid items-stretch gap-6 lg:grid-cols-4">

                    {/* Filter Sidebar */}
                    <aside className="lg:col-span-1">
                        <div className="
                    flex h-full flex-col rounded-2xl 
                    bg-white dark:bg-slate-900 
                    p-6 shadow-lg 
                    ring-1 ring-slate-200 dark:ring-slate-700
                ">

                            <div className="mb-6 flex items-center gap-2">
                                <Filter
                                    size={20}
                                    className="text-blue-900 dark:text-blue-400"
                                />

                                <h2 className="
                            text-xl font-bold 
                            text-blue-900 dark:text-blue-400
                        ">
                                    Filters
                                </h2>
                            </div>


                            {[
                                {
                                    label: "Sort By",
                                    options: [
                                        "Latest First",
                                        "Oldest First",
                                        "Last Date",
                                        "Vacancies"
                                    ]
                                },
                                {
                                    label: "Department",
                                    options: [
                                        "All Departments",
                                        "Education",
                                        "Railways",
                                        "Health",
                                        "Police",
                                        "Banking",
                                        "Defense",
                                        "PWD"
                                    ]
                                },
                                {
                                    label: "State",
                                    options: [
                                        "All States",
                                        "Delhi",
                                        "Uttar Pradesh",
                                        "Maharashtra",
                                        "Rajasthan",
                                        "Punjab"
                                    ]
                                },
                                {
                                    label: "Qualification",
                                    options: [
                                        "All Qualifications",
                                        "10th Pass",
                                        "12th Pass",
                                        "Diploma",
                                        "Graduate",
                                        "Post Graduate",
                                        "B.Tech",
                                        "MBA"
                                    ]
                                },
                                {
                                    label: "Job Type",
                                    options: [
                                        "All Types",
                                        "Permanent",
                                        "Contract",
                                        "Apprenticeship",
                                        "Internship"
                                    ]
                                },
                                {
                                    label: "Age Limit",
                                    options: [
                                        "Any",
                                        "18 - 25",
                                        "18 - 30",
                                        "21 - 35",
                                        "35+"
                                    ]
                                }
                            ].map((filter) => (
                                <div className="mb-5" key={filter.label}>
                                    <label className="
                                mb-2 block text-sm font-semibold
                                text-slate-700 dark:text-slate-300
                            ">
                                        {filter.label}
                                    </label>

                                    <select
                                        className="
                                w-full rounded-xl border
                                border-slate-300 dark:border-slate-700
                                bg-slate-50 dark:bg-slate-800
                                px-4 py-3
                                text-slate-900 dark:text-white
                                outline-none
                                focus:border-blue-700
                                focus:ring-4 focus:ring-blue-100
                                "
                                    >
                                        {filter.options.map(option => (
                                            <option key={option}>
                                                {option}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ))}


                            <div className="mb-6">
                                <label className="
                            mb-3 block text-sm font-semibold
                            text-slate-700 dark:text-slate-300
                        ">
                                    Status
                                </label>

                                <div className="
                            space-y-3 
                            text-slate-700 dark:text-slate-300
                        ">
                                    {
                                        [
                                            "Active",
                                            "Closing Soon",
                                            "Upcoming",
                                            "Closed"
                                        ].map(item => (
                                            <label
                                                key={item}
                                                className="flex items-center gap-3"
                                            >
                                                <input
                                                    type="checkbox"
                                                    className="rounded"
                                                />
                                                {item}
                                            </label>
                                        ))
                                    }
                                </div>
                            </div>


                            <div className="mt-auto">
                                <button
                                    className="
                            w-full rounded-xl
                            bg-blue-900 dark:bg-blue-700
                            py-3 font-semibold text-white
                            transition
                            hover:bg-blue-800 dark:hover:bg-blue-600
                            "
                                >
                                    Apply Filters
                                </button>
                            </div>

                        </div>
                    </aside>



                    {/* Recruitment Section */}
                    <div className="lg:col-span-3 flex h-full flex-col">

                        <div className="space-y-5">

                            {dummyRecruitments.map((job) => (
                                <div
                                    key={job.id}
                                    className="
                    rounded-2xl
                    bg-white dark:bg-slate-900
                    p-6 shadow-lg
                    ring-1 ring-slate-200 dark:ring-slate-700
                    transition-all duration-300
                    hover:-translate-y-1 hover:shadow-xl
                    "
                                >

                                    <div className="
                            flex flex-col gap-4
                            md:flex-row md:items-start md:justify-between
                        ">

                                        <div>

                                            <h2 className="
                                    text-xl font-bold
                                    text-blue-900 dark:text-blue-400
                                ">
                                                {job.title}
                                            </h2>


                                            <div className="
                                    mt-2 flex items-center gap-2
                                    text-slate-600 dark:text-slate-400
                                ">
                                                <Building2 size={18} />
                                                <span>{job.department}</span>
                                            </div>

                                        </div>


                                        <div className="flex flex-wrap items-center gap-4">

                                            <div className="
                                    flex items-center gap-2
                                    rounded-lg
                                    bg-red-50 dark:bg-red-950/40
                                    px-3 py-2
                                ">

                                                <Clock3
                                                    size={16}
                                                    className="text-red-500"
                                                />

                                                <span className="
                                        text-sm
                                        text-slate-500 dark:text-slate-400
                                    ">
                                                    Last Date:
                                                </span>


                                                <span className="
                                        font-semibold text-red-600
                                    ">
                                                    {job.lastDate}
                                                </span>

                                            </div>


                                            <span
                                                className={`
                                rounded-full px-4 py-2 text-sm font-semibold
                                ${job.status === "Closing Soon"
                                                        ?
                                                        "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300"
                                                        :
                                                        "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                                                    }
                                `}
                                            >
                                                {job.status}
                                            </span>

                                        </div>

                                    </div>



                                    <div className="
                            mt-6 grid gap-5 lg:grid-cols-5
                        ">


                                        <div>
                                            <p className="
                                    text-sm text-slate-500 dark:text-slate-400
                                ">
                                                Location
                                            </p>

                                            <p className="
                                    font-semibold
                                    text-slate-800 dark:text-white
                                ">
                                                {job.location}
                                            </p>
                                        </div>



                                        <div className="flex gap-2">

                                            <CalendarDays
                                                size={18}
                                                className="
                                mt-1 text-blue-900
                                dark:text-blue-400
                                "
                                            />

                                            <div>

                                                <p className="
                                    text-sm text-slate-500 dark:text-slate-400
                                    ">
                                                    Posted On
                                                </p>

                                                <p className="
                                    font-semibold
                                    text-slate-800 dark:text-white
                                    ">
                                                    {job.postedOn}
                                                </p>

                                            </div>

                                        </div>



                                        <div>
                                            <p className="
                                text-sm text-slate-500 dark:text-slate-400
                                ">
                                                Vacancies
                                            </p>

                                            <p className="
                                font-semibold
                                text-slate-800 dark:text-white
                                ">
                                                {job.vacancies}
                                            </p>
                                        </div>



                                        <div className="flex items-end">

                                            <button
                                                className="
                                w-full rounded-xl
                                bg-blue-900 dark:bg-blue-700
                                px-4 py-3
                                font-medium text-white
                                hover:bg-blue-800
                                dark:hover:bg-blue-600
                                "
                                            >
                                                View Details
                                            </button>

                                        </div>



                                        <div className="flex items-end">

                                            <button
                                                className="
                                w-full rounded-xl
                                border border-blue-900
                                dark:border-blue-400
                                px-4 py-3
                                font-medium
                                text-blue-900 dark:text-blue-300
                                hover:bg-blue-50
                                dark:hover:bg-slate-800
                                "
                                            >
                                                Download PDF
                                            </button>

                                        </div>


                                    </div>

                                </div>
                            ))}

                        </div>



                        <div className="mt-5">

                            <button
                                className="
                    w-full rounded-2xl
                    border border-blue-900
                    dark:border-blue-400
                    bg-white dark:bg-slate-900
                    py-4
                    font-semibold
                    text-blue-900 dark:text-blue-300
                    hover:bg-blue-50
                    dark:hover:bg-slate-800
                    "
                            >
                                View More Recruitments →
                            </button>

                        </div>


                    </div>

                </div>
            </div>
        </section>
    );
};

export default NoticeBoard;