import React, { useState, useEffect } from "react";
import {
  AppId,
  ChatMessage,
  DesktopGridItem,
  MemoryItem,
  NotificationItem,
  PhoneSettings,
  PhoneTheme,
  ShoppingProduct,
  WorldBookEntry,
} from "../../types";
import { StatusBar } from "./StatusBar";
import { HomeIndicator } from "./HomeIndicator";
import { HomeScreen } from "./HomeScreen";
import { NotificationBanner } from "./NotificationBanner";
import { ChatApp } from "../apps/ChatApp";
import { WorldBookApp } from "../apps/WorldBookApp";
import { MemoryApp } from "../apps/MemoryApp";
import { ShoppingApp } from "../apps/ShoppingApp";
import { ThemeApp } from "../apps/ThemeApp";
import { SettingsApp } from "../apps/SettingsApp";
import { storage } from "../../utils/storage";
import { playPhoneSound } from "../../utils/audioEffects";
import { Smartphone, Maximize2, Minimize2, Volume2, Power } from "lucide-react";

export const PhoneFrame: React.FC = () => {
  // State initialization with local persistence
  const [messages, setMessages] = useState<ChatMessage[]>(() => storage.getMessages());
  const [worldBook, setWorldBook] = useState<WorldBookEntry[]>(() => storage.getWorldBook());
  const [memories, setMemories] = useState<MemoryItem[]>(() => storage.getMemories());
  const [settings, setSettings] = useState<PhoneSettings>(() => storage.getSettings());
  const [theme, setTheme] = useState<PhoneTheme>(() => storage.getTheme());
  const [desktopLayout, setDesktopLayout] = useState<DesktopGridItem[]>(() => storage.getDesktopLayout());
  const [balance, setBalance] = useState<number>(() => storage.getBalance());

  // Active Screen
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeNotification, setActiveNotification] = useState<NotificationItem | null>(null);
  const [isPhoneBezelMode, setIsPhoneBezelMode] = useState(true);

  // Sync to local storage
  useEffect(() => {
    storage.saveMessages(messages);
  }, [messages]);

  useEffect(() => {
    storage.saveWorldBook(worldBook);
  }, [worldBook]);

  useEffect(() => {
    storage.saveMemories(memories);
  }, [memories]);

  useEffect(() => {
    storage.saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    storage.saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    storage.saveDesktopLayout(desktopLayout);
  }, [desktopLayout]);

  useEffect(() => {
    storage.saveBalance(balance);
  }, [balance]);

  // Handle open app
  const handleOpenApp = (appId: AppId) => {
    setActiveApp(appId);
    if (appId === "chat") {
      setUnreadCount(0);
    }
  };

  // Handle go home
  const handleGoHome = () => {
    setActiveApp(null);
  };

  // Handle user send message
  const handleSendMessage = (msg: ChatMessage) => {
    setMessages((prev) => [...prev, msg]);
  };

  // Handle AI receive message
  const handleReceiveMessage = (msg: ChatMessage) => {
    setMessages((prev) => [...prev, msg]);
    if (activeApp !== "chat") {
      setUnreadCount((c) => c + 1);
      setActiveNotification({
        id: `notif-${Date.now()}`,
        appId: "chat",
        title: settings.aiName,
        body: msg.content,
        time: "刚刚",
        avatar: settings.aiAvatar,
      });
      setTimeout(() => {
        setActiveNotification((current) =>
          current?.id === `notif-${Date.now()}` ? null : current
        );
      }, 5000);
    }
  };

  // Handle send gift from shopping app
  const handleSendGiftToChat = (product: ShoppingProduct) => {
    const giftUserMsg: ChatMessage = {
      id: `msg-gift-user-${Date.now()}`,
      role: "user",
      content: `[赠送了心意礼物：${product.name}]`,
      timestamp: Date.now(),
      type: "gift",
      giftInfo: {
        name: product.name,
        icon: "gift",
        price: product.price,
      },
    };

    const companionReactionMsg: ChatMessage = {
      id: `msg-gift-ai-${Date.now() + 1}`,
      role: "ai",
      content: product.companionReaction,
      timestamp: Date.now() + 500,
      type: "text",
    };

    setMessages((prev) => [...prev, giftUserMsg, companionReactionMsg]);

    // Show notification banner if not currently on chat
    if (activeApp !== "chat") {
      setUnreadCount((c) => c + 1);
      setActiveNotification({
        id: `notif-gift-${Date.now()}`,
        appId: "chat",
        title: settings.aiName,
        body: `收到你的礼物「${product.name}」啦！`,
        time: "刚刚",
        avatar: settings.aiAvatar,
      });
    }
  };

  // Render wallpaper overlay class
  const getWallpaperOverlayClass = () => {
    switch (theme.wallpaperOverlay) {
      case "dim":
        return "bg-black/35";
      case "blur":
        return "backdrop-blur-md bg-white/20";
      default:
        return "bg-black/10";
    }
  };

  return (
    <div
      id="phone-virtual-root"
      className="w-full min-h-screen bg-neutral-900 text-neutral-900 flex flex-col items-center justify-center p-0 sm:p-4 md:p-6 overflow-hidden select-none font-sans"
    >
      {/* Top Floating Controls Bar (for desktop preview switching) */}
      <div className="hidden sm:flex items-center gap-3 mb-3 bg-neutral-800/90 backdrop-blur-md px-4 py-1.5 rounded-full border border-neutral-700/80 text-white text-xs font-medium shadow-lg z-40">
        <span className="flex items-center gap-1 text-neutral-300">
          <Smartphone className="w-3.5 h-3.5" />
          <span>拟真手机 OS 模拟器</span>
        </span>
        <div className="w-px h-3 bg-neutral-600" />
        <button
          id="toggle-bezel-mode-btn"
          onClick={() => setIsPhoneBezelMode(!isPhoneBezelMode)}
          className="flex items-center gap-1 hover:text-white text-neutral-300 transition-colors"
        >
          {isPhoneBezelMode ? (
            <>
              <Maximize2 className="w-3 h-3" />
              <span>全屏视角</span>
            </>
          ) : (
            <>
              <Minimize2 className="w-3 h-3" />
              <span>手机真机外壳</span>
            </>
          )}
        </button>
      </div>

      {/* Outer Phone Shell / Frame */}
      <div
        id="phone-device-chassis"
        className={`relative w-full transition-all duration-300 flex flex-col ${
          isPhoneBezelMode
            ? "max-w-[395px] h-[835px] max-h-[96vh] rounded-[46px] border-[10px] border-neutral-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.1)] bg-neutral-950 p-1"
            : "max-w-md h-screen max-h-screen rounded-none border-none shadow-none bg-neutral-950 p-0"
        }`}
      >
        {/* Screen Inner Viewport */}
        <div
          id="phone-screen-viewport"
          className="relative flex-1 w-full h-full rounded-[38px] overflow-hidden flex flex-col bg-neutral-900 shadow-inner"
          style={{
            backgroundImage: `url(${theme.wallpaperUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Wallpaper Texture / Dim Layer */}
          <div
            className={`absolute inset-0 z-0 transition-all ${getWallpaperOverlayClass()}`}
          />

          {/* Status Bar */}
          <div className="relative z-30 shrink-0">
            <StatusBar darkMode={false} />
          </div>

          {/* Notification Banner */}
          <NotificationBanner
            notification={activeNotification}
            onOpen={(appId) => {
              setActiveApp(appId as AppId);
              setActiveNotification(null);
            }}
            onDismiss={() => setActiveNotification(null)}
          />

          {/* App Window Viewport or Desktop */}
          <div className="relative z-10 flex-1 flex flex-col min-h-0 overflow-hidden">
            {activeApp === null && (
              <HomeScreen
                items={desktopLayout}
                theme={theme}
                settings={settings}
                unreadCount={unreadCount}
                onOpenApp={handleOpenApp}
                onReorderItems={(newItems) => setDesktopLayout(newItems)}
              />
            )}

            {activeApp === "chat" && (
              <ChatApp
                messages={messages}
                settings={settings}
                worldBook={worldBook}
                memories={memories}
                onSendMessage={handleSendMessage}
                onReceiveMessage={handleReceiveMessage}
                onClearChat={() => setMessages([])}
                onBack={handleGoHome}
                onAddMemories={(newMems) => {
                  setMemories((prev) => [...newMems, ...prev]);
                }}
              />
            )}

            {activeApp === "worldbook" && (
              <WorldBookApp
                entries={worldBook}
                onUpdateEntries={(newEntries) => setWorldBook(newEntries)}
                onBack={handleGoHome}
              />
            )}

            {activeApp === "memory" && (
              <MemoryApp
                memories={memories}
                onUpdateMemories={(newMems) => setMemories(newMems)}
                onBack={handleGoHome}
              />
            )}

            {activeApp === "shopping" && (
              <ShoppingApp
                settings={settings}
                balance={balance}
                onUpdateBalance={(newBal) => setBalance(newBal)}
                onSendGiftToChat={handleSendGiftToChat}
                onBack={handleGoHome}
              />
            )}

            {activeApp === "theme" && (
              <ThemeApp
                theme={theme}
                onUpdateTheme={(newTheme) => setTheme(newTheme)}
                onBack={handleGoHome}
              />
            )}

            {activeApp === "settings" && (
              <SettingsApp
                settings={settings}
                onUpdateSettings={(newSettings) => setSettings(newSettings)}
                onBack={handleGoHome}
              />
            )}
          </div>

          {/* Bottom Home Indicator */}
          <div className="relative z-30 shrink-0">
            <HomeIndicator
              onGoHome={handleGoHome}
              darkMode={activeApp === null}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
