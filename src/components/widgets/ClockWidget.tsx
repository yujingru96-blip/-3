import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";

export const ClockWidget: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(time.getHours()).padStart(2, "0");
  const minutes = String(time.getMinutes()).padStart(2, "0");
  const month = time.getMonth() + 1;
  const date = time.getDate();
  const dayNames = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const day = dayNames[time.getDay()];

  return (
    <div
      id="desktop-clock-widget"
      className="w-full h-full bg-white/80 backdrop-blur-md rounded-3xl p-4 border border-neutral-200/90 shadow-sm flex flex-col justify-between select-none text-neutral-900 transition-all hover:bg-white/95"
    >
      <div className="flex items-center justify-between text-neutral-500 text-xs">
        <div className="flex items-center gap-1.5 font-medium">
          <Clock className="w-3.5 h-3.5 text-neutral-700" />
          <span>TIME</span>
        </div>
        <span className="font-mono text-[11px] text-neutral-400">
          {month}月{date}日 {day}
        </span>
      </div>

      <div className="flex items-baseline justify-between my-auto">
        <div className="text-3xl font-light tracking-tighter text-neutral-900 font-mono">
          {hours}:{minutes}
        </div>
        <div className="text-[11px] font-medium text-neutral-500 bg-neutral-100/90 px-2 py-0.5 rounded-full border border-neutral-200">
          极简生活
        </div>
      </div>
    </div>
  );
};
