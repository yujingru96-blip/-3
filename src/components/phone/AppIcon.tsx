import React from "react";
import { AppId, PhoneTheme } from "../../types";
import { APP_DEFINITIONS } from "../../data/defaultData";
import {
  MessageCircle,
  BookOpen,
  Brain,
  ShoppingBag,
  Palette,
  Sliders,
} from "lucide-react";
import { playPhoneSound } from "../../utils/audioEffects";

interface AppIconProps {
  appId: AppId;
  theme: PhoneTheme;
  unreadCount?: number;
  onClick: (appId: AppId) => void;
  isDragging?: boolean;
}

export const AppIcon: React.FC<AppIconProps> = ({
  appId,
  theme,
  unreadCount = 0,
  onClick,
  isDragging = false,
}) => {
  const def = APP_DEFINITIONS[appId] || {
    id: appId,
    name: appId,
    defaultIcon: "MessageCircle",
  };

  const customIconUrl = theme.customIcons?.[appId];

  const renderIconGraphic = () => {
    if (customIconUrl) {
      return (
        <img
          src={customIconUrl}
          alt={def.name}
          className="w-full h-full object-cover rounded-2xl"
        />
      );
    }

    switch (appId) {
      case "chat":
        return <MessageCircle className="w-7 h-7 text-neutral-900 stroke-[1.8]" />;
      case "worldbook":
        return <BookOpen className="w-7 h-7 text-neutral-900 stroke-[1.8]" />;
      case "memory":
        return <Brain className="w-7 h-7 text-neutral-900 stroke-[1.8]" />;
      case "shopping":
        return <ShoppingBag className="w-7 h-7 text-neutral-900 stroke-[1.8]" />;
      case "theme":
        return <Palette className="w-7 h-7 text-neutral-900 stroke-[1.8]" />;
      case "settings":
        return <Sliders className="w-7 h-7 text-neutral-900 stroke-[1.8]" />;
      default:
        return <MessageCircle className="w-7 h-7 text-neutral-900 stroke-[1.8]" />;
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    playPhoneSound("tap");
    onClick(appId);
  };

  return (
    <div
      id={`app-icon-${appId}`}
      onClick={handleClick}
      className={`flex flex-col items-center justify-center cursor-pointer select-none group transition-transform ${
        isDragging ? "opacity-40 scale-95" : "hover:scale-105 active:scale-95"
      }`}
    >
      <div className="relative w-15 h-15 rounded-2xl bg-white/90 backdrop-blur-md border border-neutral-200/90 shadow-sm flex items-center justify-center transition-all group-hover:shadow-md group-hover:border-neutral-400">
        {renderIconGraphic()}

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-neutral-900 text-white font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white shadow-xs">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </div>

      {theme.showAppLabels && (
        <span className="mt-1.5 text-[11px] font-medium text-neutral-800 tracking-tight drop-shadow-xs truncate max-w-[64px] text-center">
          {def.name}
        </span>
      )}
    </div>
  );
};
