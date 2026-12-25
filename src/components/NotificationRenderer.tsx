"use client";

import { useAuth } from '../context/AuthContext';
import { useChatContext } from '../context/ChatContext';

export default function NotificationRenderer() {
  const { notifications } = useAuth();
  
  // We try to get ChatContext safely. 
  // If it's not available (e.g. outside provider), we default to false.
  let isChatOpen = false;
  try {
    const chatContext = useChatContext();
    isChatOpen = chatContext.isChatOpen;
  } catch (_e) {
    // Ignore error if useChatContext is called outside provider
  }

  return (
    <div 
      className={`fixed left-4 right-4 sm:left-auto sm:right-6 flex-col-reverse items-end z-[9999] flex gap-3 pointer-events-none transition-smooth ${
        isChatOpen ? 'top-6 bottom-auto' : 'bottom-24'
      }`}
    >
      {notifications.map((n) => (
        <div
          key={n.id}
          role={n.type === "success" ? "status" : "alert"}
          className="pointer-events-auto card flex max-w-sm items-start gap-3 p-4 shadow-lg animate-slideInUp"
        >
          <span
            aria-hidden
            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.type === "success" ? "bg-green-600" : "bg-red-600"}`}
          />
          <p className="text-sm font-medium text-zinc-900 dark:text-white">{n.message}</p>
        </div>
      ))}
    </div>
  );
}
