export type AppId = "chat" | "settings" | "worldbook" | "memory" | "shopping" | "theme";

export interface AppDefinition {
  id: AppId;
  name: string;
  defaultIcon: string; // Lucide icon identifier
  iconColor?: string;
  badge?: number;
}

export interface DesktopGridItem {
  id: string;
  type: "app" | "widget";
  appId?: AppId;
  widgetType?: "clock" | "companion_status" | "quote";
  title?: string;
  col: number; // 0 to 3 (4 cols)
  row: number; // 0 to 5
  colSpan: number; // 1 or 2 or 4
  rowSpan: number; // 1 or 2
}

export type WorldBookPosition = "prefix" | "middle" | "postfix";

export interface WorldBookEntry {
  id: string;
  title: string;
  position: WorldBookPosition;
  keywords: string[]; // Triggers if present in chat, or empty for always-active
  content: string;
  enabled: boolean;
  priority: number; // 1-100
  updatedAt: number;
}

export interface MemoryItem {
  id: string;
  content: string;
  weight: number; // 1 (Minor detail) to 5 (Crucial core memory)
  enabled: boolean;
  createdAt: number;
  isAutoExtracted?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "ai" | "system";
  content: string;
  timestamp: number;
  type?: "text" | "image" | "voice" | "gift";
  mediaUrl?: string;
  voiceDuration?: number; // in seconds
  giftInfo?: {
    name: string;
    icon: string;
    price: number;
    message?: string;
  };
}

export interface ShoppingProduct {
  id: string;
  name: string;
  category: "gift" | "snack" | "device" | "lifestyle";
  price: number;
  description: string;
  image: string;
  tag: string;
  companionReaction: string; // Real reaction AI says when given this gift
}

export interface PhoneSettings {
  customEndpoint: string;
  customApiKey: string;
  model: string;
  userName: string;
  userAvatar: string;
  aiName: string;
  aiAvatar: string;
  aiPersonaDescription: string;
  aiStatus: string;
  temperature: number;
  enableTypingSimulation: boolean;
  typingDelayMs: number;
}

export interface PhoneTheme {
  wallpaperUrl: string;
  wallpaperOverlay: "none" | "dim" | "blur" | "matrix";
  colorMode: "pure-white" | "warm-white" | "dark-minimal";
  customIcons: Partial<Record<AppId, string>>; // Base64 or image URL
  showAppLabels: boolean;
  dockApps: AppId[];
}

export interface NotificationItem {
  id: string;
  appId: AppId;
  title: string;
  body: string;
  time: string;
  avatar?: string;
}
