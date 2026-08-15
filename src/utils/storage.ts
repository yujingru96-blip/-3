import {
  DesktopGridItem,
  MemoryItem,
  PhoneSettings,
  PhoneTheme,
  WorldBookEntry,
  ChatMessage,
  ShoppingProduct,
} from "../types";
import {
  DEFAULT_DESKTOP_ITEMS,
  DEFAULT_MEMORIES,
  DEFAULT_PHONE_SETTINGS,
  DEFAULT_PHONE_THEME,
  DEFAULT_SHOPPING_PRODUCTS,
  DEFAULT_WORLDBOOK,
  INITIAL_CHAT_MESSAGES,
} from "../data/defaultData";

const STORAGE_KEYS = {
  MESSAGES: "phone_ai_messages",
  WORLDBOOK: "phone_ai_worldbook",
  MEMORIES: "phone_ai_memories",
  SETTINGS: "phone_ai_settings",
  THEME: "phone_ai_theme",
  DESKTOP_LAYOUT: "phone_ai_desktop_layout",
  BALANCE: "phone_ai_wallet_balance",
  PURCHASED: "phone_ai_purchased_products",
};

export const storage = {
  getMessages(): ChatMessage[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      return data ? JSON.parse(data) : INITIAL_CHAT_MESSAGES;
    } catch {
      return INITIAL_CHAT_MESSAGES;
    }
  },
  saveMessages(messages: ChatMessage[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
    } catch (e) {
      console.warn("Failed to persist messages", e);
    }
  },

  getWorldBook(): WorldBookEntry[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.WORLDBOOK);
      return data ? JSON.parse(data) : DEFAULT_WORLDBOOK;
    } catch {
      return DEFAULT_WORLDBOOK;
    }
  },
  saveWorldBook(wb: WorldBookEntry[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.WORLDBOOK, JSON.stringify(wb));
    } catch (e) {
      console.warn("Failed to persist worldbook", e);
    }
  },

  getMemories(): MemoryItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MEMORIES);
      return data ? JSON.parse(data) : DEFAULT_MEMORIES;
    } catch {
      return DEFAULT_MEMORIES;
    }
  },
  saveMemories(mem: MemoryItem[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.MEMORIES, JSON.stringify(mem));
    } catch (e) {
      console.warn("Failed to persist memories", e);
    }
  },

  getSettings(): PhoneSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_PHONE_SETTINGS, ...JSON.parse(data) } : DEFAULT_PHONE_SETTINGS;
    } catch {
      return DEFAULT_PHONE_SETTINGS;
    }
  },
  saveSettings(settings: PhoneSettings) {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.warn("Failed to persist settings", e);
    }
  },

  getTheme(): PhoneTheme {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.THEME);
      return data ? { ...DEFAULT_PHONE_THEME, ...JSON.parse(data) } : DEFAULT_PHONE_THEME;
    } catch {
      return DEFAULT_PHONE_THEME;
    }
  },
  saveTheme(theme: PhoneTheme) {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(theme));
    } catch (e) {
      console.warn("Failed to persist theme", e);
    }
  },

  getDesktopLayout(): DesktopGridItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DESKTOP_LAYOUT);
      return data ? JSON.parse(data) : DEFAULT_DESKTOP_ITEMS;
    } catch {
      return DEFAULT_DESKTOP_ITEMS;
    }
  },
  saveDesktopLayout(layout: DesktopGridItem[]) {
    try {
      localStorage.setItem(STORAGE_KEYS.DESKTOP_LAYOUT, JSON.stringify(layout));
    } catch (e) {
      console.warn("Failed to persist desktop layout", e);
    }
  },

  getBalance(): number {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BALANCE);
      return data ? parseFloat(data) : 999;
    } catch {
      return 999;
    }
  },
  saveBalance(amount: number) {
    try {
      localStorage.setItem(STORAGE_KEYS.BALANCE, String(amount));
    } catch (e) {
      console.warn("Failed to persist balance", e);
    }
  },
};
