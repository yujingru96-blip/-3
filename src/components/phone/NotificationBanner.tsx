import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { NotificationItem } from "../../types";
import { MessageCircle, ShoppingBag, Bell, X } from "lucide-react";
import { playPhoneSound } from "../../utils/audioEffects";

interface NotificationBannerProps {
  notification: NotificationItem | null;
  onOpen: (appId: string) => void;
  onDismiss: () => void;
}

export const NotificationBanner: React.FC<NotificationBannerProps> = ({
  notification,
  onOpen,
  onDismiss,
}) => {
  if (!notification) return null;

  const getIcon = () => {
    switch (notification.appId) {
      case "chat":
        return <MessageCircle className="w-4 h-4 text-neutral-900" />;
      case "shopping":
        return <ShoppingBag className="w-4 h-4 text-neutral-900" />;
      default:
        return <Bell className="w-4 h-4 text-neutral-900" />;
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        id="phone-notification-banner"
        initial={{ y: -60, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: -60, opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="absolute top-12 left-4 right-4 z-50 bg-white/95 backdrop-blur-md text-neutral-900 p-3 rounded-2xl shadow-xl border border-neutral-200/80 cursor-pointer"
        onClick={() => {
          playPhoneSound("tap");
          onOpen(notification.appId);
        }}
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            {notification.avatar ? (
              <img
                src={notification.avatar}
                alt=""
                className="w-8 h-8 rounded-full object-cover border border-neutral-200"
              />
            ) : (
              <div className="w-8 h-8 rounded-xl bg-neutral-100 flex items-center justify-center border border-neutral-200">
                {getIcon()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-900 truncate">
                  {notification.title}
                </span>
                <span className="text-[10px] text-neutral-400 font-mono">
                  {notification.time}
                </span>
              </div>
              <p className="text-xs text-neutral-600 truncate mt-0.5">
                {notification.body}
              </p>
            </div>
          </div>
          <button
            id="notification-dismiss-btn"
            onClick={(e) => {
              e.stopPropagation();
              onDismiss();
            }}
            className="p-1 text-neutral-400 hover:text-neutral-700 rounded-full"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
