import React from "react";

export interface DashboardStatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  gradientFrom: string;
  gradientTo: string;
  onViewDetails?: () => void;
}
