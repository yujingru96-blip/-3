import React, { useState } from "react";
import { WorldBookEntry, WorldBookPosition } from "../../types";
import {
  ArrowLeft,
  Plus,
  Search,
  BookOpen,
  Tag,
  ToggleLeft,
  ToggleRight,
  Edit2,
  Trash2,
  Download,
  Upload,
  Layers,
  Sparkles,
} from "lucide-react";
import { playPhoneSound } from "../../utils/audioEffects";

interface WorldBookAppProps {
  entries: WorldBookEntry[];
  onUpdateEntries: (entries: WorldBookEntry[]) => void;
  onBack: () => void;
}

export const WorldBookApp: React.FC<WorldBookAppProps> = ({
  entries,
  onUpdateEntries,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<"all" | WorldBookPosition>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isEditing, setIsEditing] = useState<WorldBookEntry | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Form State
  const [formTitle, setFormTitle] = useState("");
  const [formPosition, setFormPosition] = useState<WorldBookPosition>("middle");
  const [formKeywords, setFormKeywords] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formPriority, setFormPriority] = useState(80);
  const [formEnabled, setFormEnabled] = useState(true);

  const filteredEntries = entries.filter((item) => {
    if (activeTab !== "all" && item.position !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleOpenCreate = () => {
    playPhoneSound("tap");
    setFormTitle("");
    setFormPosition(activeTab === "all" ? "middle" : activeTab);
    setFormKeywords("");
    setFormContent("");
    setFormPriority(80);
    setFormEnabled(true);
    setIsEditing(null);
    setIsCreating(true);
  };

  const handleOpenEdit = (entry: WorldBookEntry) => {
    playPhoneSound("tap");
    setIsEditing(entry);
    setFormTitle(entry.title);
    setFormPosition(entry.position);
    setFormKeywords(entry.keywords.join("，"));
    setFormContent(entry.content);
    setFormPriority(entry.priority);
    setFormEnabled(entry.enabled);
    setIsCreating(true);
  };

  const handleSave = () => {
    if (!formTitle.trim() || !formContent.trim()) {
      alert("请填写标题和设定内容");
      return;
    }

    playPhoneSound("tap");
    const keywordsArr = formKeywords
      .split(/[,，、\s]+/)
      .map((k) => k.trim())
      .filter(Boolean);

    if (isEditing) {
      const updated = entries.map((item) =>
        item.id === isEditing.id
          ? {
              ...item,
              title: formTitle.trim(),
              position: formPosition,
              keywords: keywordsArr,
              content: formContent.trim(),
              priority: formPriority,
              enabled: formEnabled,
              updatedAt: Date.now(),
            }
          : item
      );
      onUpdateEntries(updated);
    } else {
      const newEntry: WorldBookEntry = {
        id: `wb-${Date.now()}`,
        title: formTitle.trim(),
        position: formPosition,
        keywords: keywordsArr,
        content: formContent.trim(),
        priority: formPriority,
        enabled: formEnabled,
        updatedAt: Date.now(),
      };
      onUpdateEntries([newEntry, ...entries]);
    }

    setIsCreating(false);
    setIsEditing(null);
  };

  const handleDelete = (id: string) => {
    if (confirm("确定要删除这条世界书设定吗？")) {
      playPhoneSound("tap");
      onUpdateEntries(entries.filter((e) => e.id !== id));
    }
  };

  const handleToggle = (id: string) => {
    playPhoneSound("tap");
    onUpdateEntries(
      entries.map((e) => (e.id === id ? { ...e, enabled: !e.enabled } : e))
    );
  };

  const getPositionBadge = (pos: WorldBookPosition) => {
    switch (pos) {
      case "prefix":
        return (
          <span className="text-[10px] font-medium bg-neutral-900 text-white px-2 py-0.5 rounded-full">
            前置设定 (Prefix)
          </span>
        );
      case "middle":
        return (
          <span className="text-[10px] font-medium bg-neutral-200 text-neutral-800 px-2 py-0.5 rounded-full">
            中置情境 (Middle)
          </span>
        );
      case "postfix":
        return (
          <span className="text-[10px] font-medium bg-neutral-800 text-white px-2 py-0.5 rounded-full">
            后置约束 (Postfix)
          </span>
        );
    }
  };

  return (
    <div
      id="app-worldbook-container"
      className="flex-1 flex flex-col h-full bg-neutral-50 text-neutral-900 select-none overflow-hidden"
    >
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
            <h1 className="font-semibold text-sm text-neutral-900">世界书</h1>
            <p className="text-[10px] text-neutral-400">设定集与背景知识库</p>
          </div>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-1 bg-neutral-900 text-white text-xs font-medium px-3 py-1.5 rounded-full hover:bg-neutral-800 transition-colors shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>新建设定</span>
        </button>
      </div>

      {/* Search & Segmented Tabs */}
      <div className="p-3 bg-white border-b border-neutral-200/90 space-y-2.5 shrink-0">
        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索条目、内容或触发词..."
            className="w-full bg-neutral-100 rounded-xl pl-8 pr-3 py-1.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:bg-white border border-neutral-200"
          />
        </div>

        {/* Position Tabs */}
        <div className="grid grid-cols-4 gap-1 bg-neutral-100 p-1 rounded-xl text-xs font-medium">
          <button
            onClick={() => {
              playPhoneSound("tap");
              setActiveTab("all");
            }}
            className={`py-1 rounded-lg transition-all ${
              activeTab === "all"
                ? "bg-white text-neutral-900 shadow-xs font-semibold"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            全部 ({entries.length})
          </button>
          <button
            onClick={() => {
              playPhoneSound("tap");
              setActiveTab("prefix");
            }}
            className={`py-1 rounded-lg transition-all ${
              activeTab === "prefix"
                ? "bg-white text-neutral-900 shadow-xs font-semibold"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            前置 ({entries.filter((e) => e.position === "prefix").length})
          </button>
          <button
            onClick={() => {
              playPhoneSound("tap");
              setActiveTab("middle");
            }}
            className={`py-1 rounded-lg transition-all ${
              activeTab === "middle"
                ? "bg-white text-neutral-900 shadow-xs font-semibold"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            中置 ({entries.filter((e) => e.position === "middle").length})
          </button>
          <button
            onClick={() => {
              playPhoneSound("tap");
              setActiveTab("postfix");
            }}
            className={`py-1 rounded-lg transition-all ${
              activeTab === "postfix"
                ? "bg-white text-neutral-900 shadow-xs font-semibold"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            后置 ({entries.filter((e) => e.position === "postfix").length})
          </button>
        </div>
      </div>

      {/* Entries List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12 text-neutral-400 text-xs">
            <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p>暂无符合条件的世界书设定</p>
          </div>
        ) : (
          filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className={`bg-white rounded-2xl p-4 border transition-all ${
                entry.enabled
                  ? "border-neutral-200/90 shadow-xs"
                  : "border-neutral-200/40 opacity-60 bg-neutral-50"
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-semibold text-xs text-neutral-900">
                    {entry.title}
                  </h2>
                  {getPositionBadge(entry.position)}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleToggle(entry.id)}
                    className="text-neutral-400 hover:text-neutral-900 transition-colors"
                  >
                    {entry.enabled ? (
                      <ToggleRight className="w-5 h-5 text-neutral-900" />
                    ) : (
                      <ToggleLeft className="w-5 h-5 text-neutral-300" />
                    )}
                  </button>
                  <button
                    onClick={() => handleOpenEdit(entry)}
                    className="p-1 text-neutral-400 hover:text-neutral-700 rounded"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="p-1 text-neutral-400 hover:text-rose-600 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Keywords */}
              {entry.keywords && entry.keywords.length > 0 ? (
                <div className="flex items-center gap-1.5 flex-wrap mb-2">
                  <Tag className="w-3 h-3 text-neutral-400" />
                  {entry.keywords.map((kw, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded-md border border-neutral-200 font-mono"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-[10px] text-neutral-400 mb-2 font-mono">
                  ⚡ 常驻全局生效
                </div>
              )}

              {/* Content */}
              <p className="text-xs text-neutral-600 leading-relaxed whitespace-pre-wrap bg-neutral-50 p-2.5 rounded-xl border border-neutral-100">
                {entry.content}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Create / Edit Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border border-neutral-200 max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h2 className="font-semibold text-sm text-neutral-900">
                {isEditing ? "编辑世界书设定" : "新建世界书设定"}
              </h2>
              <button
                onClick={() => setIsCreating(false)}
                className="text-neutral-400 hover:text-neutral-900 text-sm font-semibold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-neutral-700 mb-1">
                  条目标题
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="例如：相识纪念日 / TA的生活喜好"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">
                  注入位置 (分前、中、后)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "prefix", name: "前置 (Prefix)", desc: "核心底模" },
                    { id: "middle", name: "中置 (Middle)", desc: "情境知识" },
                    { id: "postfix", name: "后置 (Postfix)", desc: "强化约束" },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setFormPosition(p.id as WorldBookPosition)}
                      className={`p-2 rounded-xl text-left border transition-all ${
                        formPosition === p.id
                          ? "border-neutral-900 bg-neutral-900 text-white font-medium"
                          : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
                      }`}
                    >
                      <div className="text-[11px] font-semibold">{p.name}</div>
                      <div
                        className={`text-[9px] ${
                          formPosition === p.id ? "text-neutral-300" : "text-neutral-400"
                        }`}
                      >
                        {p.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">
                  触发关键词 (以逗号隔开，留空则常驻生效)
                </label>
                <input
                  type="text"
                  value={formKeywords}
                  onChange={(e) => setFormKeywords(e.target.value)}
                  placeholder="例如：喝咖啡, 逛街, 生日, 电影"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">
                  设定详情内容
                </label>
                <textarea
                  rows={4}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="详细描述关于世界观、TA的秘密、你们的过往经历等设定内容..."
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="font-medium text-neutral-700">启用该设定</span>
                <input
                  type="checkbox"
                  checked={formEnabled}
                  onChange={(e) => setFormEnabled(e.target.checked)}
                  className="w-4 h-4 rounded text-neutral-900 focus:ring-neutral-900"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="flex-1 py-2 rounded-xl border border-neutral-200 text-neutral-600 font-medium text-xs hover:bg-neutral-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 py-2 rounded-xl bg-neutral-900 text-white font-medium text-xs hover:bg-neutral-800"
              >
                保存设定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
