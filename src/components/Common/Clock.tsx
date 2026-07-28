import { memo, useEffect, useState } from "react";
import { CalendarDays, Clock3 } from "lucide-react";

interface ClockProps {
  isMobile?: boolean;
}

const Clock: React.FC<ClockProps> = ({ isMobile }) => {
  const [dateTime, setDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedDate = dateTime.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const formattedTime = dateTime.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  if (isMobile) {
    return (
      <div className="flex justify-center gap-4 border-t border-white/10 py-2 text-xs">
        <div className="flex items-center gap-1">
          <CalendarDays className="h-4 w-4 text-amber-300" />
          {formattedDate}
        </div>

        <div className="flex items-center gap-1">
          <Clock3 className="h-4 w-4 text-cyan-300" />
          <span className="tabular-nums">{formattedTime}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="hidden lg:flex items-center gap-4 rounded-lg bg-white/10 px-4 py-2 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <CalendarDays className="h-4 w-4 text-amber-300" />
        <span className="text-xs font-medium whitespace-nowrap">
          {formattedDate}
        </span>
      </div>

      <div className="h-5 w-px bg-white/20" />

      <div className="flex items-center gap-2">
        <Clock3 className="h-4 w-4 text-cyan-300" />
        <span className="text-xs font-semibold tabular-nums whitespace-nowrap">
          {formattedTime}
        </span>
      </div>
    </div>
  );
};

export default memo(Clock);
