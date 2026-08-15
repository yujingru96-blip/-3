import React, { useState, useEffect } from "react";
import { Wifi, Battery } from "lucide-react";

interface StatusBarProps {
  darkMode?: boolean;
}

export const StatusBar: React.FC<StatusBarProps> = ({ darkMode = false }) => {
  const [timeStr, setTimeStr] = useState("12:00");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setTimeStr(`${hours}:${minutes}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const textColor = darkMode ? "text-white" : "text-neutral-900";

  return (
    <div
      id="phone-status-bar"
      className={`h-11 w-full px-6 flex items-center justify-between text-xs font-medium select-none z-50 transition-colors ${textColor}`}
    >
      {/* Time */}
      <div className="w-14 text-left font-semibold tracking-tight text-[13px]">
        {timeStr}
      </div>

      {/* Dynamic Island / Camera Punch Hole */}
      <div className="h-4 w-20 bg-neutral-900/90 rounded-full flex items-center justify-center space-x-1.5 shadow-sm">
        <div className="w-2 h-2 rounded-full bg-neutral-950 border border-neutral-700/50" />
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/80 animate-pulse" />
      </div>

      {/* Status Icons */}
      <div className="w-14 flex items-center justify-end space-x-1.5">
        <div className="flex items-end space-x-0.5 h-2.5">
          <div className="w-0.5 h-1 bg-current rounded-xs" />
          <div className="w-0.5 h-1.5 bg-current rounded-xs" />
          <div className="w-0.5 h-2 bg-current rounded-xs" />
          <div className="w-0.5 h-2.5 bg-current rounded-xs" />
        </div>
        <Wifi className="w-3.5 h-3.5 stroke-[2.2]" />
        <div className="flex items-center">
          <Battery className="w-4 h-4 stroke-[2.2]" />
        </div>
      </div>
    </div>
  );
};
