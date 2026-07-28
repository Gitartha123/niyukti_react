import React, { memo } from "react";
import { ArrowRight } from "lucide-react";

interface DashboardStatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  gradientFrom: string;
  gradientTo: string;
  onViewDetails?: () => void;
}

const DashboardStatCard: React.FC<DashboardStatCardProps> = ({
  title,
  value,
  icon,
  gradientFrom,
  gradientTo,
  onViewDetails,
}) => {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradientFrom} ${gradientTo} p-6 text-white shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl`}
    >
      <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
      
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-sm font-medium text-white/80 uppercase tracking-wider">{title}</p>
          <h3 className="mt-2 text-4xl font-bold tracking-tight">{value}</h3>
        </div>
        <div className="rounded-xl bg-white/20 p-3 shadow-inner backdrop-blur-md">
          {icon}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-4 relative z-10">
        <button
          onClick={onViewDetails}
          className="group flex items-center gap-2 text-sm font-medium text-white transition-colors hover:text-white/80"
        >
          View Details
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
};

export default memo(DashboardStatCard);
