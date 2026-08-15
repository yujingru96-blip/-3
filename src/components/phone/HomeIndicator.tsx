import React from "react";
import { playPhoneSound } from "../../utils/audioEffects";

interface HomeIndicatorProps {
  onGoHome: () => void;
  darkMode?: boolean;
}

export const HomeIndicator: React.FC<HomeIndicatorProps> = ({ onGoHome, darkMode = false }) => {
  const handleClick = () => {
    playPhoneSound("tap");
    onGoHome();
  };

  return (
    <div
      id="phone-home-indicator-container"
      className="h-7 w-full flex items-center justify-center pb-1.5 cursor-pointer z-50 group select-none"
      onClick={handleClick}
      title="点击返回桌面"
    >
      <div
        id="phone-home-bar"
        className={`w-32 h-1.5 rounded-full transition-all duration-200 group-hover:scale-x-110 group-active:scale-95 ${
          darkMode ? "bg-white/70 group-hover:bg-white" : "bg-neutral-800/60 group-hover:bg-neutral-900"
        }`}
      />
    </div>
  );
};
