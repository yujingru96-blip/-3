import React, { useState, useRef } from "react";
import { AppId, PhoneTheme } from "../../types";
import { APP_DEFINITIONS } from "../../data/defaultData";
import {
  ArrowLeft,
  Palette,
  Image as ImageIcon,
  Check,
  RotateCcw,
  Sparkles,
  Upload,
  Smartphone,
  Sliders,
} from "lucide-react";
import { playPhoneSound } from "../../utils/audioEffects";

interface ThemeAppProps {
  theme: PhoneTheme;
  onUpdateTheme: (theme: PhoneTheme) => void;
  onBack: () => void;
}

const PRESET_WALLPAPERS = [
  {
    name: "极简日落",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80",
  },
  {
    name: "黑白建筑",
    url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&q=80",
  },
  {
    name: "雾气山谷",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80",
  },
  {
    name: "极简线构",
    url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80",
  },
  {
    name: "纯净柔白",
    url: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=1200&q=80",
  },
  {
    name: "胶片街景",
    url: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=1200&q=80",
  },
];

export const ThemeApp: React.FC<ThemeAppProps> = ({
  theme,
  onUpdateTheme,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<"wallpaper" | "icons" | "layout">(
    "wallpaper"
  );
  const [customWallpaperInput, setCustomWallpaperInput] = useState("");
  const [selectedAppForIcon, setSelectedAppForIcon] = useState<AppId>("chat");
  const [customIconInput, setCustomIconInput] = useState("");

  const wallpaperFileRef = useRef<HTMLInputElement>(null);
  const iconFileRef = useRef<HTMLInputElement>(null);

  const handleSelectWallpaper = (url: string) => {
    playPhoneSound("tap");
    onUpdateTheme({
      ...theme,
      wallpaperUrl: url,
    });
  };

  const handleCustomWallpaperUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        playPhoneSound("tap");
        onUpdateTheme({ ...theme, wallpaperUrl: base64 });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleCustomIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        playPhoneSound("tap");
        onUpdateTheme({
          ...theme,
          customIcons: {
            ...theme.customIcons,
            [selectedAppForIcon]: base64,
          },
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleResetIcon = (appId: AppId) => {
    playPhoneSound("tap");
    const newIcons = { ...theme.customIcons };
    delete newIcons[appId];
    onUpdateTheme({
      ...theme,
      customIcons: newIcons,
    });
  };

  return (
    <div
      id="app-theme-container"
      className="flex-1 flex flex-col h-full bg-neutral-50 text-neutral-900 select-none overflow-hidden"
    >
      {/* Hidden File Inputs */}
      <input
        ref={wallpaperFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleCustomWallpaperUpload}
      />
      <input
        ref={iconFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleCustomIconUpload}
      />

      {/* Top Header */}
      <div className="h-14 px-4 bg-white/95 backdrop-blur-md border-b border-neutral-200/90 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              playPhoneSound("tap");
              onBack();
            }}
            className="p-1 -ml-1 text-neutral-600 hover:text-neutral-900 rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-semibold text-sm text-neutral-900">主题与个性化</h1>
            <p className="text-[10px] text-neutral-400">
              自定义手机壁纸、图标与黑白质感
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="p-3 bg-white border-b border-neutral-200/90 shrink-0">
        <div className="grid grid-cols-3 gap-1 bg-neutral-100 p-1 rounded-xl text-xs font-medium">
          <button
            onClick={() => {
              playPhoneSound("tap");
              setActiveTab("wallpaper");
            }}
            className={`py-1.5 rounded-lg transition-all ${
              activeTab === "wallpaper"
                ? "bg-white text-neutral-900 shadow-xs font-semibold"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            桌面壁纸
          </button>
          <button
            onClick={() => {
              playPhoneSound("tap");
              setActiveTab("icons");
            }}
            className={`py-1.5 rounded-lg transition-all ${
              activeTab === "icons"
                ? "bg-white text-neutral-900 shadow-xs font-semibold"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            应用图标
          </button>
          <button
            onClick={() => {
              playPhoneSound("tap");
              setActiveTab("layout");
            }}
            className={`py-1.5 rounded-lg transition-all ${
              activeTab === "layout"
                ? "bg-white text-neutral-900 shadow-xs font-semibold"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            桌面排版
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {/* Tab 1: Wallpapers */}
        {activeTab === "wallpaper" && (
          <div className="space-y-4">
            <div className="bg-white p-3.5 rounded-2xl border border-neutral-200/90 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-neutral-900">
                  自定义上传壁纸图片
                </span>
                <button
                  onClick={() => wallpaperFileRef.current?.click()}
                  className="flex items-center gap-1 bg-neutral-900 text-white px-3 py-1 rounded-full text-xs font-medium hover:bg-neutral-800 transition-all shadow-xs"
                >
                  <Upload className="w-3 h-3" />
                  <span>本地上传</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customWallpaperInput}
                  onChange={(e) => setCustomWallpaperInput(e.target.value)}
                  placeholder="或粘贴网络壁纸图片链接 (https://...)"
                  className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-1.5 text-xs text-neutral-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
                <button
                  onClick={() => {
                    if (customWallpaperInput.trim()) {
                      handleSelectWallpaper(customWallpaperInput.trim());
                      setCustomWallpaperInput("");
                    }
                  }}
                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-3 py-1.5 rounded-xl text-xs font-medium border border-neutral-200"
                >
                  应用
                </button>
              </div>
            </div>

            {/* Wallpaper Overlay Filters */}
            <div className="bg-white p-3.5 rounded-2xl border border-neutral-200/90 shadow-xs space-y-2.5">
              <span className="font-semibold text-xs text-neutral-900">
                壁纸蒙版质感
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { id: "none", name: "原图清晰" },
                  { id: "dim", name: "柔和暗角" },
                  { id: "blur", name: "毛玻璃虚化" },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      playPhoneSound("tap");
                      onUpdateTheme({
                        ...theme,
                        wallpaperOverlay: item.id as any,
                      });
                    }}
                    className={`py-2 rounded-xl border text-center transition-all ${
                      theme.wallpaperOverlay === item.id
                        ? "border-neutral-900 bg-neutral-900 text-white font-semibold"
                        : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-white"
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Presets Gallery */}
            <div className="space-y-2">
              <span className="font-semibold text-xs text-neutral-900 px-1">
                精选极简黑白摄影壁纸
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {PRESET_WALLPAPERS.map((wp, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSelectWallpaper(wp.url)}
                    className="relative aspect-9/16 rounded-2xl overflow-hidden cursor-pointer border-2 transition-all group"
                    style={{
                      borderColor:
                        theme.wallpaperUrl === wp.url ? "#171717" : "#e5e5e5",
                    }}
                  >
                    <img
                      src={wp.url}
                      alt={wp.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                      <span className="text-[10px] text-white font-medium truncate">
                        {wp.name}
                      </span>
                    </div>
                    {theme.wallpaperUrl === wp.url && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-neutral-900 text-white rounded-full flex items-center justify-center shadow-md">
                        <Check className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Custom App Icons */}
        {activeTab === "icons" && (
          <div className="space-y-4">
            <div className="bg-white p-3.5 rounded-2xl border border-neutral-200/90 shadow-xs space-y-3">
              <span className="font-semibold text-xs text-neutral-900">
                1. 选择要自定义图标的应用
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(["chat", "worldbook", "memory", "shopping", "theme", "settings"] as AppId[]).map(
                  (id) => {
                    const def = APP_DEFINITIONS[id];
                    const isSelected = selectedAppForIcon === id;
                    const hasCustom = Boolean(theme.customIcons?.[id]);

                    return (
                      <button
                        key={id}
                        onClick={() => {
                          playPhoneSound("tap");
                          setSelectedAppForIcon(id);
                        }}
                        className={`p-2 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                          isSelected
                            ? "border-neutral-900 bg-neutral-900 text-white shadow-xs"
                            : "border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-white"
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center overflow-hidden border ${
                            isSelected ? "border-neutral-700 bg-neutral-800" : "border-neutral-200 bg-white"
                          }`}
                        >
                          {hasCustom ? (
                            <img
                              src={theme.customIcons[id]}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-bold font-mono">
                              {def.name.slice(0, 1)}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-medium truncate max-w-full">
                          {def.name}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Custom Icon Action */}
            <div className="bg-white p-4 rounded-2xl border border-neutral-200/90 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-neutral-900">
                  2. 为「{APP_DEFINITIONS[selectedAppForIcon]?.name}」上传自定义图标
                </span>
                {theme.customIcons?.[selectedAppForIcon] && (
                  <button
                    onClick={() => handleResetIcon(selectedAppForIcon)}
                    className="text-[11px] text-rose-600 hover:text-rose-700 flex items-center gap-1 font-medium"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>恢复默认</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => iconFileRef.current?.click()}
                  className="flex-1 py-2 bg-neutral-900 text-white rounded-xl text-xs font-medium hover:bg-neutral-800 flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>上传自定义图标图片</span>
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={customIconInput}
                  onChange={(e) => setCustomIconInput(e.target.value)}
                  placeholder="或输入图标图片在线链接..."
                  className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-1.5 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
                <button
                  onClick={() => {
                    if (customIconInput.trim()) {
                      onUpdateTheme({
                        ...theme,
                        customIcons: {
                          ...theme.customIcons,
                          [selectedAppForIcon]: customIconInput.trim(),
                        },
                      });
                      setCustomIconInput("");
                      playPhoneSound("tap");
                    }
                  }}
                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 px-3 py-1.5 rounded-xl text-xs font-medium border border-neutral-200"
                >
                  设置
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Desktop Layout */}
        {activeTab === "layout" && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-neutral-200/90 shadow-xs space-y-3.5">
              <span className="font-semibold text-xs text-neutral-900">
                桌面显示偏好
              </span>

              <div className="flex items-center justify-between text-xs">
                <div>
                  <div className="font-medium text-neutral-800">显示应用文字标签</div>
                  <p className="text-[10px] text-neutral-400">在图标下方显示应用名称</p>
                </div>
                <input
                  type="checkbox"
                  checked={theme.showAppLabels}
                  onChange={(e) => {
                    playPhoneSound("tap");
                    onUpdateTheme({
                      ...theme,
                      showAppLabels: e.target.checked,
                    });
                  }}
                  className="w-4 h-4 rounded text-neutral-900 focus:ring-neutral-900"
                />
              </div>

              <div className="h-px bg-neutral-100" />

              <div className="text-xs space-y-2">
                <div className="font-medium text-neutral-800">
                  底部常驻 Dock 栏应用
                </div>
                <p className="text-[10px] text-neutral-400">
                  勾选最多 4 个应用常驻在桌面底部
                </p>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  {(["chat", "worldbook", "memory", "shopping", "theme", "settings"] as AppId[]).map(
                    (id) => {
                      const isDock = theme.dockApps.includes(id);
                      return (
                        <button
                          key={id}
                          onClick={() => {
                            playPhoneSound("tap");
                            let updated = [...theme.dockApps];
                            if (isDock) {
                              if (updated.length <= 2) {
                                alert("Dock 栏至少保留 2 个应用");
                                return;
                              }
                              updated = updated.filter((x) => x !== id);
                            } else {
                              if (updated.length >= 4) {
                                alert("Dock 栏最多放置 4 个应用");
                                return;
                              }
                              updated.push(id);
                            }
                            onUpdateTheme({ ...theme, dockApps: updated });
                          }}
                          className={`py-1.5 px-2 rounded-xl text-center text-xs border transition-all ${
                            isDock
                              ? "bg-neutral-900 text-white font-medium border-neutral-900"
                              : "bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-white"
                          }`}
                        >
                          {APP_DEFINITIONS[id]?.name}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
