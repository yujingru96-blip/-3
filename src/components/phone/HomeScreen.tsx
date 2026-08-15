import React, { useState } from "react";
import { AppId, DesktopGridItem, PhoneSettings, PhoneTheme } from "../../types";
import { AppIcon } from "./AppIcon";
import { ClockWidget } from "../widgets/ClockWidget";
import { StatusWidget } from "../widgets/StatusWidget";
import { playPhoneSound } from "../../utils/audioEffects";
import { GripVertical } from "lucide-react";

interface HomeScreenProps {
  items: DesktopGridItem[];
  theme: PhoneTheme;
  settings: PhoneSettings;
  unreadCount: number;
  onOpenApp: (appId: AppId) => void;
  onReorderItems: (newItems: DesktopGridItem[]) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  items,
  theme,
  settings,
  unreadCount,
  onOpenApp,
  onReorderItems,
}) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleDragStart = (id: string) => {
    setDraggedId(id);
    playPhoneSound("tap");
  };

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggedId && draggedId !== id) {
      setDragOverId(id);
    }
  };

  const handleDrop = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }

    const newItems = [...items];
    const sourceIdx = newItems.findIndex((item) => item.id === draggedId);
    const targetIdx = newItems.findIndex((item) => item.id === targetId);

    if (sourceIdx !== -1 && targetIdx !== -1) {
      // Swap positions
      const temp = newItems[sourceIdx];
      newItems[sourceIdx] = newItems[targetIdx];
      newItems[targetIdx] = temp;
      onReorderItems(newItems);
      playPhoneSound("tap");
    }

    setDraggedId(null);
    setDragOverId(null);
  };

  return (
    <div
      id="phone-home-screen"
      className="relative flex-1 flex flex-col justify-between px-5 pt-3 pb-3 overflow-hidden select-none"
    >
      {/* Top Edit Layout Mode Toggle (Subtle Helper) */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-medium text-neutral-500 tracking-wider">
          DESKTOP
        </span>
        <button
          id="toggle-edit-mode-btn"
          onClick={() => {
            playPhoneSound("tap");
            setIsEditMode(!isEditMode);
          }}
          className="text-[11px] font-medium text-neutral-600 hover:text-neutral-900 bg-white/70 backdrop-blur-md px-2 py-0.5 rounded-full border border-neutral-200/80 transition-colors flex items-center gap-1"
          title="切换拖拽排版模式"
        >
          <GripVertical className="w-3 h-3" />
          <span>{isEditMode ? "完成排布" : "自由排列"}</span>
        </button>
      </div>

      {/* Grid Container */}
      <div className="flex-1 flex flex-col gap-4 overflow-y-auto no-scrollbar">
        {/* Widget Section */}
        <div className="flex flex-col gap-3">
          {items
            .filter((item) => item.type === "widget")
            .map((item) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => handleDragStart(item.id)}
                onDragOver={(e) => handleDragOver(e, item.id)}
                onDrop={() => handleDrop(item.id)}
                className={`transition-all duration-200 cursor-grab active:cursor-grabbing ${
                  draggedId === item.id ? "opacity-30 scale-95" : ""
                } ${
                  dragOverId === item.id ? "ring-2 ring-neutral-900 ring-offset-2 rounded-3xl" : ""
                } ${isEditMode ? "animate-wiggle" : ""}`}
              >
                {item.widgetType === "clock" && <ClockWidget />}
                {item.widgetType === "companion_status" && (
                  <StatusWidget
                    settings={settings}
                    onOpenChat={() => onOpenApp("chat")}
                  />
                )}
              </div>
            ))}
        </div>

        {/* Apps Grid */}
        <div className="grid grid-cols-4 gap-y-5 gap-x-2.5 pt-2">
          {items
            .filter((item) => item.type === "app" && item.appId)
            .map((item) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => handleDragStart(item.id)}
                onDragOver={(e) => handleDragOver(e, item.id)}
                onDrop={() => handleDrop(item.id)}
                className={`flex items-center justify-center transition-all duration-200 cursor-grab active:cursor-grabbing ${
                  draggedId === item.id ? "opacity-30 scale-90" : ""
                } ${
                  dragOverId === item.id
                    ? "ring-2 ring-neutral-900 ring-offset-2 rounded-2xl"
                    : ""
                } ${isEditMode ? "animate-wiggle" : ""}`}
              >
                <AppIcon
                  appId={item.appId as AppId}
                  theme={theme}
                  unreadCount={item.appId === "chat" ? unreadCount : 0}
                  onClick={onOpenApp}
                  isDragging={draggedId === item.id}
                />
              </div>
            ))}
        </div>
      </div>

      {/* Dock Bar */}
      <div
        id="phone-dock-bar"
        className="mt-3 bg-white/70 backdrop-blur-xl rounded-3xl p-3 border border-neutral-200/80 shadow-md flex items-center justify-around"
      >
        {theme.dockApps.map((appId) => (
          <AppIcon
            key={`dock-${appId}`}
            appId={appId}
            theme={{ ...theme, showAppLabels: false }}
            unreadCount={appId === "chat" ? unreadCount : 0}
            onClick={onOpenApp}
          />
        ))}
      </div>
    </div>
  );
};
