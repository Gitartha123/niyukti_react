import { memo, useEffect, useState } from "react";
import { Building2, Briefcase, FileText, Users } from "lucide-react";
import DashboardStatCard from "../../components/DashboardModules/Dashboard/DashboardStatCard";
import RecentActivities from "../../components/DashboardModules/Dashboard/RecentActivities";
import QuickActions from "../../components/DashboardModules/Dashboard/QuickActions";
import { getDashboardStats, type DashboardStats } from "../../api/dashboardApi";

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Dashboard Overview</h1>
      </div>

      {/* Primary Statistic Cards */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          title="Total Offices Onboarded"
          value={stats?.totalOffices ?? "..."}
          icon={<Building2 className="h-8 w-8 text-white" />}
          gradientFrom="from-blue-500"
          gradientTo="to-indigo-600"
          onViewDetails={() => console.log("View Offices Details")}
        />
        <DashboardStatCard
          title="Total Recruitments Initiated"
          value={stats?.totalRecruitments ?? "..."}
          icon={<Briefcase className="h-8 w-8 text-white" />}
          gradientFrom="from-emerald-500"
          gradientTo="to-teal-600"
          onViewDetails={() => console.log("View Recruitments Details")}
        />
        <DashboardStatCard
          title="Total Applications Received"
          value={342}
          icon={<FileText className="h-8 w-8 text-white" />}
          gradientFrom="from-purple-500"
          gradientTo="to-pink-600"
          onViewDetails={() => console.log("View Applications Details")}
        />
        <DashboardStatCard
          title="Total Active Users"
          value={156}
          icon={<Users className="h-8 w-8 text-white" />}
          gradientFrom="from-orange-500"
          gradientTo="to-red-600"
          onViewDetails={() => console.log("View Users Details")}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content / Chart Placeholder */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm border border-gray-100 dark:border-slate-800 h-96 flex flex-col">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Recruitment Trends</h3>
            <div className="flex-1 rounded-xl bg-gray-50 dark:bg-slate-800/50 flex items-center justify-center border border-dashed border-gray-200 dark:border-slate-700">
              <p className="text-gray-400 dark:text-slate-500">Chart Placeholder</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <QuickActions />
        </div>

        {/* Recent Activities */}
        <div className="space-y-6">
          <RecentActivities />
        </div>
      </div>
    </div>
  );
};

export default memo(Dashboard);
