import React from "react";
import * as LucideIcons from "lucide-react";
import { Menu } from "lucide-react";

export const availableIcons = Object.keys(LucideIcons).filter(
  (key) => /^[A-Z]/.test(key) && key !== "LucideProps" && key !== "Icon" && key !== "Icons"
);

export const iconMap: Record<string, React.ReactNode> = new Proxy({}, {
  get: (_target, name: string) => {
    // Prevent React/JS internals from matching unexpected property checks
    if (typeof name !== "string" || name === "then" || name === "__esModule") {
      return undefined;
    }
    
    const Icon = (LucideIcons as any)[name];
    if (Icon) {
      return <Icon className="h-5 w-5" />;
    }
    return <Menu className="h-5 w-5" />;
  }
});
