import React, { useState } from "react";
import { ShoppingProduct, ChatMessage, PhoneSettings } from "../../types";
import { DEFAULT_SHOPPING_PRODUCTS } from "../../data/defaultData";
import {
  ArrowLeft,
  ShoppingBag,
  Gift,
  Heart,
  Search,
  Sparkles,
  CreditCard,
  Check,
  Plus,
} from "lucide-react";
import { playPhoneSound } from "../../utils/audioEffects";

interface ShoppingAppProps {
  settings: PhoneSettings;
  balance: number;
  onUpdateBalance: (newBalance: number) => void;
  onSendGiftToChat: (product: ShoppingProduct) => void;
  onBack: () => void;
}

export const ShoppingApp: React.FC<ShoppingAppProps> = ({
  settings,
  balance,
  onUpdateBalance,
  onSendGiftToChat,
  onBack,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [giftSuccessAlert, setGiftSuccessAlert] = useState<{
    name: string;
    reaction: string;
  } | null>(null);

  const categories = [
    { id: "all", name: "精选好物" },
    { id: "gift", name: "心意礼物" },
    { id: "snack", name: "咖啡下午茶" },
    { id: "device", name: "摄影数码" },
    { id: "lifestyle", name: "居家氛围" },
  ];

  const filteredProducts = DEFAULT_SHOPPING_PRODUCTS.filter((prod) => {
    if (selectedCategory !== "all" && prod.category !== selectedCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.description.toLowerCase().includes(q) ||
        prod.tag.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSendGift = (product: ShoppingProduct) => {
    if (balance < product.price) {
      alert("余额不足，已为您自动补充 500 元额度！");
      onUpdateBalance(balance + 500);
      return;
    }

    playPhoneSound("gift");
    onUpdateBalance(balance - product.price);
    onSendGiftToChat(product);

    setGiftSuccessAlert({
      name: product.name,
      reaction: product.companionReaction,
    });

    setTimeout(() => {
      setGiftSuccessAlert(null);
    }, 4500);
  };

  const handleTopUp = () => {
    playPhoneSound("tap");
    onUpdateBalance(balance + 500);
  };

  return (
    <div
      id="app-shopping-container"
      className="flex-1 flex flex-col h-full bg-neutral-50 text-neutral-900 select-none overflow-hidden"
    >
      {/* Top Navigation */}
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
            <h1 className="font-semibold text-sm text-neutral-900">Shopping</h1>
            <p className="text-[10px] text-neutral-400">生活精选与心意礼物</p>
          </div>
        </div>

        {/* Balance Display */}
        <div className="flex items-center gap-1.5 bg-neutral-100 px-2.5 py-1 rounded-full border border-neutral-200">
          <CreditCard className="w-3.5 h-3.5 text-neutral-500" />
          <span className="text-xs font-mono font-semibold text-neutral-900">
            ¥{balance}
          </span>
          <button
            onClick={handleTopUp}
            className="text-[10px] font-bold text-neutral-500 hover:text-neutral-900 ml-0.5"
            title="快捷补充额度"
          >
            +
          </button>
        </div>
      </div>

      {/* Gift Success Floating Toast */}
      {giftSuccessAlert && (
        <div className="bg-neutral-900 text-white p-3 mx-3 my-2 rounded-2xl shadow-xl flex items-start gap-2.5 animate-fade-in z-30">
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
            <Gift className="w-4 h-4 text-amber-300" />
          </div>
          <div className="flex-1 min-w-0 text-xs">
            <div className="font-semibold text-white">
              已将「{giftSuccessAlert.name}」送给 {settings.aiName}！
            </div>
            <p className="text-neutral-300 text-[11px] mt-0.5 line-clamp-2">
              {settings.aiName} 回复："{giftSuccessAlert.reaction}"
            </p>
          </div>
          <button
            onClick={() => setGiftSuccessAlert(null)}
            className="text-neutral-400 hover:text-white text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* Category Pills & Search */}
      <div className="p-3 bg-white border-b border-neutral-200/90 space-y-2.5 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索商品或心意礼物..."
            className="w-full bg-neutral-100 rounded-xl pl-8 pr-3 py-1.5 text-xs text-neutral-900 placeholder-neutral-400 focus:outline-none focus:bg-white border border-neutral-200"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                playPhoneSound("tap");
                setSelectedCategory(cat.id);
              }}
              className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? "bg-neutral-900 text-white shadow-xs font-semibold"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="flex-1 overflow-y-auto p-3.5 grid grid-cols-2 gap-3 no-scrollbar">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-2xl overflow-hidden border border-neutral-200/90 shadow-xs flex flex-col justify-between hover:shadow-md transition-all group"
          >
            <div className="relative aspect-4/3 overflow-hidden bg-neutral-100">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute top-2 left-2 bg-white/90 backdrop-blur-md text-neutral-800 font-mono text-[9px] px-1.5 py-0.5 rounded-md font-medium border border-neutral-200">
                {product.tag}
              </span>
            </div>

            <div className="p-2.5 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-semibold text-xs text-neutral-900 line-clamp-1">
                  {product.name}
                </h3>
                <p className="text-[10px] text-neutral-500 line-clamp-2 mt-1 leading-normal">
                  {product.description}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-neutral-100 flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-neutral-900">
                  ¥{product.price}
                </span>

                <button
                  onClick={() => handleSendGift(product)}
                  className="flex items-center gap-1 bg-neutral-900 text-white px-2.5 py-1 rounded-xl text-[11px] font-medium hover:bg-neutral-800 active:scale-95 transition-all shadow-xs"
                  title={`送给 ${settings.aiName}`}
                >
                  <Gift className="w-3 h-3" />
                  <span>送给TA</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
