import type { Recruitment } from "../types/recruitment";

export const recruitmentApi = async (): Promise<Recruitment[]> => {

    return new Promise((resolve) => {

        setTimeout(() => {
            resolve([
                {
                    id: 1,
                    title: "Junior Engineer Recruitment 2025",
                    department: "Public Works Department (PWD)",
                    location: "New Delhi",
                    postedOn: "05 July 2025",
                    lastDate: "28 July 2025",
                    vacancies: 245,
                    status: "Active",
                },
                {
                    id: 2,
                    title: "Staff Nurse Recruitment 2025",
                    department: "Ministry of Health",
                    location: "Delhi",
                    postedOn: "01 July 2025",
                    lastDate: "24 July 2025",
                    vacancies: 120,
                    status: "Active",
                },
                {
                    id: 3,
                    title: "Assistant Professor Recruitment",
                    department: "Higher Education Department",
                    location: "Uttar Pradesh",
                    postedOn: "30 June 2025",
                    lastDate: "20 July 2025",
                    vacancies: 82,
                    status: "Closing Soon",
                },
                {
                    id: 4,
                    title: "Assistant Professor Recruitment",
                    department: "Higher Education Department",
                    location: "Uttar Pradesh",
                    postedOn: "30 June 2025",
                    lastDate: "20 July 2025",
                    vacancies: 82,
                    status: "Closing Soon",
                },
            ])
        }, 2000)
    })
}