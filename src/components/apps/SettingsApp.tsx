import React, { useState, useRef } from "react";
import { PhoneSettings } from "../../types";
import {
  ArrowLeft,
  Key,
  Globe,
  Cpu,
  User,
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Upload,
  RotateCcw,
  Code2,
  Download,
  Info,
} from "lucide-react";
import { playPhoneSound } from "../../utils/audioEffects";
import { DEFAULT_PHONE_SETTINGS } from "../../data/defaultData";

interface SettingsAppProps {
  settings: PhoneSettings;
  onUpdateSettings: (settings: PhoneSettings) => void;
  onBack: () => void;
}

export const SettingsApp: React.FC<SettingsAppProps> = ({
  settings,
  onUpdateSettings,
  onBack,
}) => {
  const [formData, setFormData] = useState<PhoneSettings>(settings);
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testMsg, setTestMsg] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const userAvatarInputRef = useRef<HTMLInputElement>(null);
  const aiAvatarInputRef = useRef<HTMLInputElement>(null);

  const handleTestConnection = async () => {
    setTestStatus("testing");
    setTestMsg("");
    playPhoneSound("tap");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Ping 测试连接" }],
          systemInstruction: "请仅回复一个简短问候即可。",
          customEndpoint: formData.customEndpoint,
          customApiKey: formData.customApiKey,
          model: formData.model || "gemini-3.7-flash",
          temperature: 0.7,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || `连接失败 (HTTP ${res.status})`);
      }

      const data = await res.json();
      setTestStatus("success");
      setTestMsg(`连接成功！AI回复：${data.text?.slice(0, 30)}...`);
      playPhoneSound("receive");
    } catch (e: any) {
      setTestStatus("error");
      setTestMsg(`连接异常：${e.message}`);
    }
  };

  const handleSave = () => {
    playPhoneSound("tap");
    onUpdateSettings(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleResetDefaults = () => {
    if (confirm("确定要恢复默认设置吗？")) {
      playPhoneSound("tap");
      setFormData(DEFAULT_PHONE_SETTINGS);
      onUpdateSettings(DEFAULT_PHONE_SETTINGS);
    }
  };

  const handleAvatarUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "user" | "ai"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        if (type === "user") {
          setFormData((prev) => ({ ...prev, userAvatar: base64 }));
        } else {
          setFormData((prev) => ({ ...prev, aiAvatar: base64 }));
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div
      id="app-settings-container"
      className="flex-1 flex flex-col h-full bg-neutral-50 text-neutral-900 select-none overflow-hidden"
    >
      {/* Hidden File Upload Inputs */}
      <input
        ref={userAvatarInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleAvatarUpload(e, "user")}
      />
      <input
        ref={aiAvatarInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleAvatarUpload(e, "ai")}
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
            <h1 className="font-semibold text-sm text-neutral-900">系统设置</h1>
            <p className="text-[10px] text-neutral-400">
              API接口、真人人设与核心配置
            </p>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="bg-neutral-900 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full hover:bg-neutral-800 transition-all shadow-xs"
        >
          保存设置
        </button>
      </div>

      {saveSuccess && (
        <div className="bg-emerald-600 text-white text-xs px-4 py-2 flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>设置已成功保存并实时生效！</span>
        </div>
      )}

      {/* Main Settings Form */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs no-scrollbar">
        {/* Section 1: API & Model Settings */}
        <div className="bg-white p-4 rounded-2xl border border-neutral-200/90 shadow-xs space-y-3">
          <div className="flex items-center gap-2 font-semibold text-neutral-900 text-xs border-b border-neutral-100 pb-2">
            <Globe className="w-4 h-4 text-neutral-700" />
            <span>API 接口与模型配置</span>
          </div>

          <div>
            <label className="block font-medium text-neutral-700 mb-1">
              自定义 API URL (可选，支持 OpenAI 兼容格式)
            </label>
            <input
              type="text"
              value={formData.customEndpoint}
              onChange={(e) =>
                setFormData({ ...formData, customEndpoint: e.target.value })
              }
              placeholder="留空则默认直连内置 Gemini API 后端 (例如 https://api.openai.com/v1)"
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
            <p className="text-[10px] text-neutral-400 mt-1">
              留空默认使用系统内置的高速 Gemini API 代理。
            </p>
          </div>

          <div>
            <label className="block font-medium text-neutral-700 mb-1">
              自定义 API Key (可选)
            </label>
            <input
              type="password"
              value={formData.customApiKey}
              onChange={(e) =>
                setFormData({ ...formData, customApiKey: e.target.value })
              }
              placeholder="自定义第三方 key，留空则使用内置环境密钥"
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          <div>
            <label className="block font-medium text-neutral-700 mb-1">
              模型名称 (Model Identifier)
            </label>
            <input
              type="text"
              value={formData.model}
              onChange={(e) =>
                setFormData({ ...formData, model: e.target.value })
              }
              placeholder="例如：gemini-3.7-flash / gpt-4o / deepseek-chat"
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          {/* Test Button & Result */}
          <div className="pt-1">
            <button
              onClick={handleTestConnection}
              disabled={testStatus === "testing"}
              className="w-full py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-medium rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-neutral-200"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>
                {testStatus === "testing" ? "正在连接测试中..." : "测试接口连通性"}
              </span>
            </button>

            {testStatus === "success" && (
              <div className="mt-2 p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-[11px] flex items-start gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{testMsg}</span>
              </div>
            )}

            {testStatus === "error" && (
              <div className="mt-2 p-2 bg-rose-50 text-rose-800 rounded-xl border border-rose-200 text-[11px] flex items-start gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{testMsg}</span>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Character Persona & User Profile */}
        <div className="bg-white p-4 rounded-2xl border border-neutral-200/90 shadow-xs space-y-3.5">
          <div className="flex items-center gap-2 font-semibold text-neutral-900 text-xs border-b border-neutral-100 pb-2">
            <User className="w-4 h-4 text-neutral-700" />
            <span>伴侣真人人设与身份设定</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* User Info */}
            <div className="space-y-2">
              <label className="block font-medium text-neutral-700">我的昵称</label>
              <input
                type="text"
                value={formData.userName}
                onChange={(e) =>
                  setFormData({ ...formData, userName: e.target.value })
                }
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-1.5 text-xs focus:bg-white focus:outline-none"
              />
              <div className="flex items-center gap-2 pt-1">
                <img
                  src={formData.userAvatar}
                  alt=""
                  className="w-8 h-8 rounded-full object-cover border border-neutral-200"
                />
                <button
                  type="button"
                  onClick={() => userAvatarInputRef.current?.click()}
                  className="text-[10px] bg-neutral-100 hover:bg-neutral-200 px-2 py-1 rounded-lg font-medium text-neutral-700"
                >
                  更换我的头像
                </button>
              </div>
            </div>

            {/* AI Companion Info */}
            <div className="space-y-2">
              <label className="block font-medium text-neutral-700">TA 的昵称</label>
              <input
                type="text"
                value={formData.aiName}
                onChange={(e) =>
                  setFormData({ ...formData, aiName: e.target.value })
                }
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-1.5 text-xs focus:bg-white focus:outline-none"
              />
              <div className="flex items-center gap-2 pt-1">
                <img
                  src={formData.aiAvatar}
                  alt=""
                  className="w-8 h-8 rounded-full object-cover border border-neutral-200"
                />
                <button
                  type="button"
                  onClick={() => aiAvatarInputRef.current?.click()}
                  className="text-[10px] bg-neutral-100 hover:bg-neutral-200 px-2 py-1 rounded-lg font-medium text-neutral-700"
                >
                  更换TA的头像
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-medium text-neutral-700 mb-1">
              TA 的即时状态（显示在桌面便签和小状态）
            </label>
            <input
              type="text"
              value={formData.aiStatus}
              onChange={(e) =>
                setFormData({ ...formData, aiStatus: e.target.value })
              }
              placeholder="例如：在书店喝手冲咖啡 ☕ / 在听黑胶唱片 🎧"
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          <div>
            <label className="block font-medium text-neutral-700 mb-1">
              TA 的真人性格与背景简述
            </label>
            <textarea
              rows={3}
              value={formData.aiPersonaDescription}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  aiPersonaDescription: e.target.value,
                })
              }
              placeholder="描述TA的生活背景、兴趣、说话语气习惯等..."
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 leading-relaxed"
            />
          </div>
        </div>

        {/* Section 3: Built-in System Prompt Code Guide (As requested: not an app, but code editable) */}
        <div className="bg-white p-4 rounded-2xl border border-neutral-200/90 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 font-semibold text-neutral-900 text-xs border-b border-neutral-100 pb-2">
            <Code2 className="w-4 h-4 text-neutral-700" />
            <span>内置提示词与底层代码扩展区说明</span>
          </div>

          <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 space-y-1.5 text-neutral-700 text-[11px] leading-relaxed">
            <p className="font-semibold text-neutral-900 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-neutral-600" />
              <span>内置提示词代码位置：</span>
            </p>
            <p className="font-mono bg-white px-2 py-1 rounded border border-neutral-200 text-neutral-800 select-all">
              /src/config/systemPrompts.ts
            </p>
            <p className="text-neutral-500">
              按设计要求，内置提示词不占用桌面应用图标空间，而是封装在上述独立模块中，支持随时在代码中修改基础人类拟真法则、世界书动态组装算法与自定义拓展词。
            </p>
          </div>
        </div>

        {/* Section 4: Chat Behaviors */}
        <div className="bg-white p-4 rounded-2xl border border-neutral-200/90 shadow-xs space-y-3">
          <div className="flex items-center gap-2 font-semibold text-neutral-900 text-xs border-b border-neutral-100 pb-2">
            <Sliders className="w-4 h-4 text-neutral-700" />
            <span>交互与聊天模拟参数</span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-neutral-800">
                拟真打字延迟模拟
              </div>
              <p className="text-[10px] text-neutral-400">
                显示「对方正在输入...」状态，贴近真人发消息节奏
              </p>
            </div>
            <input
              type="checkbox"
              checked={formData.enableTypingSimulation}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  enableTypingSimulation: e.target.checked,
                })
              }
              className="w-4 h-4 rounded text-neutral-900 focus:ring-neutral-900"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-medium text-neutral-700">
                回复发散度 (Temperature): {formData.temperature}
              </label>
              <span className="text-[10px] text-neutral-400">0.1 ~ 1.2</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="1.2"
              step="0.05"
              value={formData.temperature}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  temperature: parseFloat(e.target.value),
                })
              }
              className="w-full accent-neutral-900"
            />
          </div>
        </div>

        {/* Section 5: Reset Defaults */}
        <div className="pt-1">
          <button
            onClick={handleResetDefaults}
            className="w-full py-2 rounded-xl text-neutral-500 hover:text-neutral-900 border border-neutral-200 text-xs flex items-center justify-center gap-1.5 hover:bg-neutral-100 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>恢复默认设置</span>
          </button>
        </div>
      </div>
    </div>
  );
};
