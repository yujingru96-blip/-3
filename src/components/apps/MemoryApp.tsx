import React, { useState } from "react";
import { MemoryItem } from "../../types";
import {
  ArrowLeft,
  Plus,
  Search,
  Brain,
  Star,
  Trash2,
  Edit3,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Layers,
} from "lucide-react";
import { playPhoneSound } from "../../utils/audioEffects";

interface MemoryAppProps {
  memories: MemoryItem[];
  onUpdateMemories: (memories: MemoryItem[]) => void;
  onBack: () => void;
}

export const MemoryApp: React.FC<MemoryAppProps> = ({
  memories,
  onUpdateMemories,
  onBack,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedWeightFilter, setSelectedWeightFilter] = useState<number | "all">("all");
  const [isCreating, setIsCreating] = useState(false);
  const [editingItem, setEditingItem] = useState<MemoryItem | null>(null);

  // Form states
  const [formContent, setFormContent] = useState("");
  const [formWeight, setFormWeight] = useState<number>(4);
  const [formEnabled, setFormEnabled] = useState(true);

  const filteredMemories = memories.filter((item) => {
    if (selectedWeightFilter !== "all" && item.weight !== selectedWeightFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      return item.content.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const handleOpenCreate = () => {
    playPhoneSound("tap");
    setEditingItem(null);
    setFormContent("");
    setFormWeight(4);
    setFormEnabled(true);
    setIsCreating(true);
  };

  const handleOpenEdit = (item: MemoryItem) => {
    playPhoneSound("tap");
    setEditingItem(item);
    setFormContent(item.content);
    setFormWeight(item.weight);
    setFormEnabled(item.enabled);
    setIsCreating(true);
  };

  const handleSave = () => {
    if (!formContent.trim()) {
      alert("请填写记忆内容");
      return;
    }

    playPhoneSound("tap");

    if (editingItem) {
      const updated = memories.map((m) =>
        m.id === editingItem.id
          ? {
              ...m,
              content: formContent.trim(),
              weight: formWeight,
              enabled: formEnabled,
            }
          : m
      );
      onUpdateMemories(updated);
    } else {
      const newItem: MemoryItem = {
        id: `mem-${Date.now()}`,
        content: formContent.trim(),
        weight: formWeight,
        enabled: formEnabled,
        createdAt: Date.now(),
      };
      onUpdateMemories([newItem, ...memories]);
    }

    setIsCreating(false);
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    if (confirm("确定要删除这条记忆吗？")) {
      playPhoneSound("tap");
      onUpdateMemories(memories.filter((m) => m.id !== id));
    }
  };

  const handleToggle = (id: string) => {
    playPhoneSound("tap");
    onUpdateMemories(
      memories.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m))
    );
  };

  const renderStars = (weight: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-3 h-3 ${
              star <= weight
                ? "text-neutral-900 fill-neutral-900"
                : "text-neutral-300"
            }`}
          />
        ))}
      </div>
    );
  };

  const getWeightLabel = (weight: number) => {
    switch (weight) {
      case 5:
        return "5星 · 核心永久记忆";
      case 4:
        return "4星 · 关键习惯与喜好";
      case 3:
        return "3星 · 近期重要事件";
      case 2:
        return "2星 · 日常琐碎小事";
      default:
        return "1星 · 细微闲聊片段";
    }
  };

  return (
    <div
      id="app-memory-container"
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
            <h1 className="font-semibold text-sm text-neutral-900">记忆</h1>
            <p className="text-[10px] text-neutral-400">
              加权持久化对话记忆（不分类）
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-1 bg-neutral-900 text-white text-xs font-medium px-3 py-1.5 rounded-full hover:bg-neutral-800 transition-colors shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>添加记忆</span>
        </button>
      </div>

      {/* Search & Weight Filter Bar */}
      <div className="p-3 bg-white border-b border-neutral-200/90 space-y-2.5 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索任何过往记忆..."
            className="w-full bg-neutral-100 rounded-xl pl-8 pr-3 py-1.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:bg-white border border-neutral-200"
          />
        </div>

        {/* Weight Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            onClick={() => {
              playPhoneSound("tap");
              setSelectedWeightFilter("all");
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              selectedWeightFilter === "all"
                ? "bg-neutral-900 text-white shadow-xs"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            }`}
          >
            全部 ({memories.length})
          </button>
          {[5, 4, 3, 2, 1].map((w) => (
            <button
              key={w}
              onClick={() => {
                playPhoneSound("tap");
                setSelectedWeightFilter(w);
              }}
              className={`px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1 transition-all ${
                selectedWeightFilter === w
                  ? "bg-neutral-900 text-white shadow-xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              <span>{w}星</span>
              <Star className="w-3 h-3 fill-current" />
            </button>
          ))}
        </div>
      </div>

      {/* Memories Flat List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
        {filteredMemories.length === 0 ? (
          <div className="text-center py-12 text-neutral-400 text-xs">
            <Brain className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p>暂无符合权重的记忆内容</p>
          </div>
        ) : (
          filteredMemories.map((mem) => (
            <div
              key={mem.id}
              className={`bg-white rounded-2xl p-3.5 border transition-all ${
                mem.enabled
                  ? "border-neutral-200/90 shadow-xs"
                  : "border-neutral-200/40 opacity-60 bg-neutral-50"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  {renderStars(mem.weight)}
                  <span className="text-[10px] font-mono text-neutral-500">
                    {getWeightLabel(mem.weight)}
                  </span>
                  {mem.isAutoExtracted && (
                    <span className="text-[9px] bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded font-medium flex items-center gap-0.5">
                      <Sparkles className="w-2.5 h-2.5" /> 智能提炼
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleToggle(mem.id)}
                    className="text-neutral-400 hover:text-neutral-900"
                  >
                    {mem.enabled ? (
                      <ToggleRight className="w-5 h-5 text-neutral-900" />
                    ) : (
                      <ToggleLeft className="w-5 h-5 text-neutral-300" />
                    )}
                  </button>
                  <button
                    onClick={() => handleOpenEdit(mem)}
                    className="p-1 text-neutral-400 hover:text-neutral-700 rounded"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(mem.id)}
                    className="p-1 text-neutral-400 hover:text-rose-600 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-neutral-800 leading-relaxed whitespace-pre-wrap">
                {mem.content}
              </p>

              <div className="mt-2 text-[10px] text-neutral-400 font-mono">
                记录时间: {new Date(mem.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create / Edit Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl border border-neutral-200 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h2 className="font-semibold text-sm text-neutral-900">
                {editingItem ? "编辑记忆项" : "添加新记忆"}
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
                  重要程度权重 (1~5 星)
                </label>
                <div className="flex items-center justify-between bg-neutral-50 p-2.5 rounded-xl border border-neutral-200">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => {
                          playPhoneSound("tap");
                          setFormWeight(star);
                        }}
                        className="p-1 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= formWeight
                              ? "text-neutral-900 fill-neutral-900"
                              : "text-neutral-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold text-neutral-800">
                    {getWeightLabel(formWeight)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-medium text-neutral-700 mb-1">
                  记忆内容（不限类别，真实记录生活细节或关键事实）
                </label>
                <textarea
                  rows={4}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="例如：喜欢在周五晚上吃抹茶蛋糕；下个月要一起去公园看红枫..."
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="font-medium text-neutral-700">启用该记忆</span>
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
                保存记忆
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
