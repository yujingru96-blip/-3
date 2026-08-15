import React from "react";
import { Sparkles, MessageCircle } from "lucide-react";
import { PhoneSettings } from "../../types";

interface StatusWidgetProps {
  settings: PhoneSettings;
  onOpenChat: () => void;
}

export const StatusWidget: React.FC<StatusWidgetProps> = ({ settings, onOpenChat }) => {
  return (
    <div
      id="desktop-status-widget"
      onClick={onOpenChat}
      className="w-full h-full bg-white/80 backdrop-blur-md rounded-3xl p-3.5 border border-neutral-200/90 shadow-sm flex items-center justify-between select-none cursor-pointer hover:bg-white/95 transition-all group"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative">
          <img
            src={settings.aiAvatar}
            alt={settings.aiName}
            className="w-10 h-10 rounded-2xl object-cover border border-neutral-200 shadow-xs"
          />
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-xs text-neutral-900 truncate">
              {settings.aiName}
            </span>
            <Sparkles className="w-3 h-3 text-neutral-400" />
          </div>
          <p className="text-[11px] text-neutral-500 truncate mt-0.5">
            {settings.aiStatus || "随时在线陪伴"}
          </p>
        </div>
      </div>

      <div className="w-8 h-8 rounded-full bg-neutral-900 text-white flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 ml-2">
        <MessageCircle className="w-4 h-4" />
      </div>
    </div>
  );
};
