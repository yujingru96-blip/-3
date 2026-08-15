import React, { useState, useRef, useEffect } from "react";
import {
  ChatMessage,
  MemoryItem,
  PhoneSettings,
  WorldBookEntry,
} from "../../types";
import {
  Send,
  Image as ImageIcon,
  Mic,
  Smile,
  Trash2,
  Download,
  Sparkles,
  ArrowLeft,
  MoreVertical,
  Volume2,
  CheckCheck,
  AlertCircle,
  Brain,
  Gift,
} from "lucide-react";
import { playPhoneSound } from "../../utils/audioEffects";
import { buildFullSystemInstruction } from "../../config/systemPrompts";

interface ChatAppProps {
  messages: ChatMessage[];
  settings: PhoneSettings;
  worldBook: WorldBookEntry[];
  memories: MemoryItem[];
  onSendMessage: (msg: ChatMessage) => void;
  onReceiveMessage: (msg: ChatMessage) => void;
  onClearChat: () => void;
  onBack: () => void;
  onAddMemories: (newMemories: MemoryItem[]) => void;
}

export const ChatApp: React.FC<ChatAppProps> = ({
  messages,
  settings,
  worldBook,
  memories,
  onSendMessage,
  onReceiveMessage,
  onClearChat,
  onBack,
  onAddMemories,
}) => {
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isExtractingMemory, setIsExtractingMemory] = useState(false);
  const [extractAlert, setExtractAlert] = useState<string | null>(null);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (customContent?: string, type: "text" | "image" | "voice" = "text", mediaUrl?: string) => {
    const textToSend = customContent !== undefined ? customContent : inputText.trim();
    if (!textToSend && !mediaUrl) return;

    playPhoneSound(type === "text" ? "send" : "tap");

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: textToSend || (type === "image" ? "[发送了一张图片]" : "[发送了一条语音]"),
      timestamp: Date.now(),
      type,
      mediaUrl,
      voiceDuration: type === "voice" ? Math.floor(Math.random() * 8) + 3 : undefined,
    };

    onSendMessage(userMsg);
    if (customContent === undefined) {
      setInputText("");
    }

    // Trigger AI response
    setIsTyping(true);

    try {
      // Build full system instruction with WorldBook & Memories
      const systemInstruction = buildFullSystemInstruction({
        settings,
        worldBook,
        memories,
        currentInputText: textToSend,
      });

      // Prepare conversation history (last 15 messages for rich context)
      const history = [...messages, userMsg].slice(-15).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Call server backend
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history,
          systemInstruction,
          customEndpoint: settings.customEndpoint,
          customApiKey: settings.customApiKey,
          model: settings.model || "gemini-3.7-flash",
          temperature: settings.temperature || 0.85,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "回复失败，请检查设置中的网络或接口配置");
      }

      const data = await res.json();
      const replyText = data.text || "（对方正在忙，稍后回复）";

      // Realistic human typing delay simulation
      if (settings.enableTypingSimulation) {
        await new Promise((r) => setTimeout(r, settings.typingDelayMs || 1000));
      }

      playPhoneSound("receive");

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: "ai",
        content: replyText,
        timestamp: Date.now(),
        type: "text",
      };

      onReceiveMessage(aiMsg);
    } catch (error: any) {
      console.error("Chat error:", error);
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now()}-err`,
        role: "ai",
        content: `（消息未送达：${error.message || "请求异常，请检查设置"}）`,
        timestamp: Date.now(),
        type: "text",
      };
      onReceiveMessage(errorMsg);
    } finally {
      setIsTyping(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        handleSend("给你看看这个~", "image", base64);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSendVoiceSim = () => {
    playPhoneSound("camera");
    handleSend("（发送了一条 4 秒语音消息）", "voice");
  };

  // Auto Memory Extraction from Conversation
  const handleExtractMemories = async () => {
    setShowMenu(false);
    setIsExtractingMemory(true);
    setExtractAlert(null);

    try {
      const res = await fetch("/api/extract-memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messages.slice(-12),
          customApiKey: settings.customApiKey,
        }),
      });

      if (!res.ok) throw new Error("提炼记忆失败");
      const data = await res.json();
      const extracted = data.memories || [];

      if (extracted.length === 0) {
        setExtractAlert("近期的对话内容暂未发现需要长期记录的关键记忆点。");
      } else {
        const newItems: MemoryItem[] = extracted.map((m: any, idx: number) => ({
          id: `mem-extracted-${Date.now()}-${idx}`,
          content: m.content,
          weight: Math.min(Math.max(Number(m.weight) || 3, 1), 5),
          enabled: true,
          createdAt: Date.now(),
          isAutoExtracted: true,
        }));

        onAddMemories(newItems);
        playPhoneSound("gift");
        setExtractAlert(`✨ 成功提炼并存入 ${newItems.length} 条新记忆到【记忆】库中！`);
      }
    } catch (e: any) {
      setExtractAlert(`提炼失败：${e.message}`);
    } finally {
      setIsExtractingMemory(false);
      setTimeout(() => setExtractAlert(null), 4000);
    }
  };

  const handleExportChat = () => {
    setShowMenu(false);
    const content = messages
      .map(
        (m) =>
          `[${new Date(m.timestamp).toLocaleString()}] ${
            m.role === "user" ? settings.userName : settings.aiName
          }: ${m.content}`
      )
      .join("\n\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `与${settings.aiName}的聊天记录_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      id="app-chat-container"
      className="flex-1 flex flex-col h-full bg-neutral-50 text-neutral-900 select-none overflow-hidden"
    >
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />

      {/* Top Navigation Bar */}
      <div className="h-14 px-4 bg-white/95 backdrop-blur-md border-b border-neutral-200/90 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            id="chat-back-btn"
            onClick={() => {
              playPhoneSound("tap");
              onBack();
            }}
            className="p-1 -ml-1 text-neutral-600 hover:text-neutral-900 rounded-full hover:bg-neutral-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="relative">
            <img
              src={settings.aiAvatar}
              alt={settings.aiName}
              className="w-9 h-9 rounded-full object-cover border border-neutral-200"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm text-neutral-900 truncate">
                {settings.aiName}
              </span>
            </div>
            <p className="text-[11px] text-neutral-500 truncate">
              {isTyping ? "对方正在输入..." : settings.aiStatus || "在线"}
            </p>
          </div>
        </div>

        <div className="relative flex items-center gap-1">
          <button
            id="chat-extract-memory-btn"
            onClick={handleExtractMemories}
            disabled={isExtractingMemory}
            title="从近期对话提炼新记忆"
            className="p-2 text-neutral-600 hover:text-neutral-900 rounded-full hover:bg-neutral-100 disabled:opacity-50"
          >
            <Brain className="w-4 h-4" />
          </button>
          <button
            id="chat-menu-btn"
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 text-neutral-600 hover:text-neutral-900 rounded-full hover:bg-neutral-100"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {/* More Menu Dropdown */}
          {showMenu && (
            <div
              id="chat-menu-dropdown"
              className="absolute right-0 top-12 w-44 bg-white rounded-2xl shadow-xl border border-neutral-200 py-1.5 z-50 text-xs text-neutral-700"
            >
              <button
                onClick={handleExtractMemories}
                className="w-full px-3.5 py-2 flex items-center gap-2 hover:bg-neutral-100 text-left font-medium text-neutral-900"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>智能提炼记忆</span>
              </button>
              <button
                onClick={handleExportChat}
                className="w-full px-3.5 py-2 flex items-center gap-2 hover:bg-neutral-100 text-left"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出聊天记录</span>
              </button>
              <div className="h-px bg-neutral-100 my-1" />
              <button
                onClick={() => {
                  setShowMenu(false);
                  if (confirm("确定要清空与 TA 的全部聊天记录吗？")) {
                    onClearChat();
                    playPhoneSound("tap");
                  }
                }}
                className="w-full px-3.5 py-2 flex items-center gap-2 hover:bg-rose-50 text-rose-600 text-left"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>清空聊天记录</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Memory Notification Alert */}
      {extractAlert && (
        <div className="bg-neutral-900 text-white px-4 py-2 text-xs flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{extractAlert}</span>
          </div>
          <button
            onClick={() => setExtractAlert(null)}
            className="text-neutral-400 hover:text-white"
          >
            ×
          </button>
        </div>
      )}

      {/* Chat Messages List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 no-scrollbar">
        <div className="text-center my-2">
          <span className="text-[11px] font-mono text-neutral-400 bg-neutral-200/60 px-2.5 py-1 rounded-full">
            已开启与 {settings.aiName} 的加密私密陪伴对话
          </span>
        </div>

        {messages.map((msg, index) => {
          const isUser = msg.role === "user";
          const showTime =
            index === 0 ||
            msg.timestamp - messages[index - 1].timestamp > 1000 * 60 * 10;

          return (
            <div key={msg.id} className="space-y-1">
              {showTime && (
                <div className="text-center my-2">
                  <span className="text-[10px] font-mono text-neutral-400">
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              )}

              <div
                className={`flex items-end gap-2 ${
                  isUser ? "flex-row-reverse" : "flex-row"
                }`}
              >
                {/* Avatar */}
                <img
                  src={isUser ? settings.userAvatar : settings.aiAvatar}
                  alt=""
                  className="w-7 h-7 rounded-full object-cover border border-neutral-200 shrink-0 mb-1"
                />

                {/* Message Bubble */}
                <div
                  className={`max-w-[76%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs transition-all ${
                    isUser
                      ? "bg-neutral-900 text-white rounded-br-xs"
                      : "bg-white text-neutral-900 border border-neutral-200/90 rounded-bl-xs"
                  }`}
                >
                  {/* Image Type */}
                  {msg.type === "image" && msg.mediaUrl && (
                    <div className="mb-2 rounded-xl overflow-hidden border border-neutral-200">
                      <img
                        src={msg.mediaUrl}
                        alt="Photo"
                        className="w-full max-h-52 object-cover"
                      />
                    </div>
                  )}

                  {/* Gift Type */}
                  {msg.type === "gift" && msg.giftInfo && (
                    <div className="mb-2 p-2.5 rounded-xl bg-amber-50 text-amber-950 border border-amber-200 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-200 flex items-center justify-center">
                        <Gift className="w-4 h-4 text-amber-800" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-xs truncate">
                          送出了礼物：{msg.giftInfo.name}
                        </div>
                        <div className="text-[10px] text-amber-700">
                          价值 ¥{msg.giftInfo.price}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Voice Type */}
                  {msg.type === "voice" ? (
                    <button
                      onClick={() => {
                        setPlayingVoiceId(
                          playingVoiceId === msg.id ? null : msg.id
                        );
                        playPhoneSound("receive");
                      }}
                      className="flex items-center gap-2 py-0.5"
                    >
                      <Volume2 className="w-4 h-4" />
                      <div className="flex items-center gap-1 h-3">
                        <span className="w-1 h-2 bg-current rounded-full animate-pulse" />
                        <span className="w-1 h-3.5 bg-current rounded-full" />
                        <span className="w-1 h-1.5 bg-current rounded-full" />
                        <span className="w-1 h-3 bg-current rounded-full animate-pulse" />
                      </div>
                      <span className="text-xs font-mono">
                        {msg.voiceDuration || 4}"
                      </span>
                    </button>
                  ) : (
                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-end gap-2">
            <img
              src={settings.aiAvatar}
              alt=""
              className="w-7 h-7 rounded-full object-cover border border-neutral-200 shrink-0 mb-1"
            />
            <div className="bg-white border border-neutral-200/90 rounded-2xl rounded-bl-xs px-4 py-3 shadow-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" />
                <span
                  className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.15s" }}
                />
                <span
                  className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.3s" }}
                />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input Bar */}
      <div className="p-3 bg-white/95 backdrop-blur-md border-t border-neutral-200/90 shrink-0">
        <div className="flex items-center gap-2">
          {/* Voice Sim Button */}
          <button
            id="chat-send-voice-btn"
            onClick={handleSendVoiceSim}
            className="p-2 text-neutral-500 hover:text-neutral-900 rounded-full hover:bg-neutral-100 transition-colors"
            title="发送语音"
          >
            <Mic className="w-5 h-5" />
          </button>

          {/* Photo Button */}
          <button
            id="chat-send-photo-btn"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-neutral-500 hover:text-neutral-900 rounded-full hover:bg-neutral-100 transition-colors"
            title="发送图片"
          >
            <ImageIcon className="w-5 h-5" />
          </button>

          {/* Input Box */}
          <input
            id="chat-message-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={`发消息给 ${settings.aiName}...`}
            className="flex-1 bg-neutral-100 border border-neutral-200/90 rounded-full px-4 py-2 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:bg-white transition-all"
          />

          {/* Send Button */}
          <button
            id="chat-send-btn"
            onClick={() => handleSend()}
            disabled={!inputText.trim() || isTyping}
            className="w-8 h-8 rounded-full bg-neutral-900 text-white flex items-center justify-center hover:bg-neutral-800 disabled:opacity-30 disabled:hover:bg-neutral-900 transition-all shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
