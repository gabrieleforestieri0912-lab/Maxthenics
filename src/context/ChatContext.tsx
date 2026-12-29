"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { useLanguage } from "./LanguageContext";
import {
  extractProfileHints,
  loadProfile,
  readChatStream,
  saveProfile,
  type SthenoxProfile,
} from "../lib/sthenox";

export interface IMessage {
  id?: string;
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
  createdAt?: string;
  feedback?: "up" | "down" | null;
}

interface ChatHistoryItem {
  _id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

/** retryable: ripetere la stessa richiesta puo' funzionare (rete, attese), non i limiti raggiunti. */
export interface ChatError {
  text: string;
  retryable: boolean;
}

export type Corner = "bottom-right" | "bottom-left" | "top-right" | "top-left";

interface ChatContextType {
  messages: IMessage[];
  activeChatId: string | null;
  isLoading: boolean;
  isStreaming: boolean;
  history: ChatHistoryItem[];
  chatCorner: Corner;
  setChatCorner: React.Dispatch<React.SetStateAction<Corner>>;
  sendMessage: (content: string) => Promise<void>;
  stopGeneration: () => void;
  editMessage: (index: number, newContent: string) => Promise<void>;
  regenerate: () => Promise<void>;
  loadChat: (chatId: string) => Promise<void>;
  clearChat: () => void;
  refreshHistory: () => Promise<void>;
  deleteChat: (chatId: string) => Promise<boolean>;
  renameChat: (chatId: string, title: string) => Promise<void>;
  exportChat: (format: "text" | "markdown") => string;
  copyChatToClipboard: () => Promise<void>;
  searchMessages: (query: string) => { message: IMessage; index: number }[];
  isChatOpen: boolean;
  setIsChatOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setMessages: React.Dispatch<React.SetStateAction<IMessage[]>>;
  setActiveChatId: React.Dispatch<React.SetStateAction<string | null>>;
  lastError: ChatError | null;
  isOffline: boolean;
}

class ChatRequestError extends Error {
  constructor(readonly status: number, message = "") {
    super(message);
  }
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChatContext must be used within a ChatProvider");
  }
  return context;
};

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const { user, addNotification } = useAuth();
  const { locale, t } = useLanguage();
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatCorner, setChatCorner] = useState<Corner>("bottom-right");
  const [history, setHistory] = useState<ChatHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [lastError, setLastError] = useState<ChatError | null>(null);
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== "undefined" && !navigator.onLine
  );
  const profileRef = useRef<SthenoxProfile>({});

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<IMessage[]>([]);
  const activeChatIdRef = useRef<string | null>(null);

  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { activeChatIdRef.current = activeChatId; }, [activeChatId]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("maxthenicsChatCorner") as Corner | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (stored) setChatCorner(stored);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("maxthenicsChatCorner", chatCorner);
  }, [chatCorner]);

  useEffect(() => {
    profileRef.current = loadProfile();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  /** Chiude la risposta in arrivo: quel che e' gia' scritto resta. */
  const stopGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsStreaming(false);
    setIsLoading(false);
    setMessages((prev) => prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)));
  }, []);

  const clearChat = useCallback(() => {
    stopGeneration();
    setMessages([]);
    setActiveChatId(null);
    setLastError(null);
  }, [stopGeneration]);

  const deleteChat = useCallback(async (chatId: string): Promise<boolean> => {
    const response = await fetch(`/api/chat/${chatId}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) return false;
    if (activeChatIdRef.current === chatId) clearChat();
    setHistory((prev) => prev.filter((chat) => chat._id !== chatId));
    return true;
  }, [clearChat]);

  const renameChat = useCallback(async (chatId: string, title: string) => {
    try {
      const response = await fetch(`/api/chat/${chatId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });
      if (response.ok) {
        setHistory((prev) =>
          prev.map((chat) =>
            chat._id === chatId ? { ...chat, title } : chat
          )
        );
      }
    } catch (error) {
      console.error("Failed to rename chat:", error);
    }
  }, []);

  const refreshHistory = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/chat/history", {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (response.ok) {
        const data = await response.json();
        setHistory(data);
      }
    } catch (error) {
      console.error("Failed to refresh chat history:", error);
    }
  }, []);

  // Entrando, uscendo o cambiando account la conversazione aperta non e' piu' di chi guarda
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    clearChat();
    refreshHistory();
  }, [clearChat, refreshHistory, user?.email]);

  const loadChat = useCallback(async (chatId: string) => {
    stopGeneration();
    setLastError(null);
    setIsLoading(true);
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    try {
      const response = await fetch(`/api/chat/${chatId}`, { signal: abortController.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (abortController.signal.aborted) return;
      setMessages(data.messages.map((m: IMessage, i: number) => ({ ...m, id: m.id || `msg-${chatId}-${i}` })));
      setActiveChatId(chatId);
    } catch (error) {
      if (abortController.signal.aborted) return;
      console.error("Failed to load chat:", error);
      addNotification(t("Non riesco ad aprire questa chat. Riprova.", "Could not open this chat. Try again."));
    } finally {
      if (abortControllerRef.current === abortController) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  }, [stopGeneration, addNotification, t]);

  /** Chiede la risposta all'ultimo messaggio di `base`, che diventa la conversazione mostrata. */
  const streamReply = useCallback(async (base: IMessage[]): Promise<void> => {
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    setMessages(base);
    setLastError(null);
    setIsLoading(true);
    setIsStreaming(true);

    const replyId = `msg-ai-${Date.now()}`;
    const createdAt = new Date().toISOString();
    const show = (content: string, streaming: boolean) =>
      setMessages([...base, { id: replyId, role: "assistant", content, isStreaming: streaming, createdAt }]);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          messages: base.map(({ role, content }) => ({ role, content })),
          chatId: activeChatIdRef.current,
          profile: profileRef.current,
          stream: true,
        }),
        signal: abortController.signal,
      });

      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => null);
        throw new ChatRequestError(response.status, data?.message?.content);
      }

      let content = "";
      for await (const event of readChatStream(response.body)) {
        // Fermata o sostituita mentre arrivava questo pezzo: non deve piu' toccare lo schermo
        if (abortController.signal.aborted) return;
        if (event.error) throw new ChatRequestError(event.code === "timeout" ? 504 : 502, event.message);
        if (event.token) {
          content += event.token;
          show(content, true);
        }
        if (event.chatId) setActiveChatId(event.chatId);
      }
      if (abortController.signal.aborted) return;
      if (!content) throw new ChatRequestError(502);
      show(content, false);
      refreshHistory();
    } catch (error) {
      if (abortController.signal.aborted) return;
      setMessages((prev) => prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)));
      const status = error instanceof ChatRequestError ? error.status : 0;
      const serverText = error instanceof ChatRequestError && locale === "it" ? error.message : "";
      const text =
        status === 403
          ? t("Hai finito i messaggi gratuiti. Registrati per continuare.", "You have used your free messages. Sign up to continue.")
          : status === 429
            ? t("Troppe richieste. Aspetta un minuto e premi Riprova.", "Too many requests. Wait a minute and press Retry.")
            : status === 408 || status === 504
              ? t("La risposta ha impiegato troppo tempo. Premi Riprova.", "The answer took too long. Press Retry.")
              : status === 0
                ? t("Connessione interrotta. Controlla la rete e premi Riprova.", "Connection lost. Check your network and press Retry.")
                : serverText || t("Sthenox non è riuscito a rispondere. Premi Riprova.", "Sthenox could not answer. Press Retry.");
      setLastError({ text, retryable: status !== 400 && status !== 403 });
    } finally {
      // Se nel frattempo e' partita un'altra risposta, gli indicatori sono i suoi
      if (abortControllerRef.current === abortController) {
        abortControllerRef.current = null;
        setIsLoading(false);
        setIsStreaming(false);
      }
    }
  }, [locale, refreshHistory, t]);

  const sendMessage = useCallback(async (content: string): Promise<void> => {
    if (!content.trim() || abortControllerRef.current) return;

    // Raccogli hint di profilo dal testo (una domanda mirata alla volta la fa il modello).
    profileRef.current = extractProfileHints(content, profileRef.current);
    saveProfile(profileRef.current);

    await streamReply([
      ...messagesRef.current,
      { id: `msg-user-${Date.now()}`, role: "user", content, createdAt: new Date().toISOString() },
    ]);
  }, [streamReply]);

  const editMessage = useCallback(async (index: number, newContent: string): Promise<void> => {
    if (!newContent.trim() || abortControllerRef.current) return;
    const base = messagesRef.current.slice(0, index + 1);
    base[index] = { ...base[index], content: newContent };
    await streamReply(base);
  }, [streamReply]);

  /** Rifa' la risposta all'ultima domanda. Serve anche a riprovare dopo un errore. */
  const regenerate = useCallback(async (): Promise<void> => {
    const lastUser = messagesRef.current.findLastIndex((m) => m.role === "user");
    if (lastUser === -1 || abortControllerRef.current) return;
    await streamReply(messagesRef.current.slice(0, lastUser + 1));
  }, [streamReply]);

  const exportChat = useCallback((format: "text" | "markdown"): string => {
    const msgs = messagesRef.current;
    if (msgs.length === 0) return '';

    if (format === "markdown") {
      return msgs
        .map((m) => {
          const prefix = m.role === 'user' ? '**Tu:**' : '**Sthenox:**';
          return `${prefix}\n\n${m.content}\n\n---\n`;
        })
        .join('\n');
    }

    return msgs
      .map((m) => {
        const prefix = m.role === 'user' ? 'Tu:' : 'Sthenox:';
        return `${prefix}\n${m.content}\n`;
      })
      .join('\n');
  }, []);

  const copyChatToClipboard = useCallback(async () => {
    const text = exportChat('text');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // fallback
    }
  }, [exportChat]);

  const searchMessages = useCallback((query: string) => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return messagesRef.current
      .map((m, i) => ({ message: m, index: i }))
      .filter(({ message }) => message.content.toLowerCase().includes(lowerQuery));
  }, []);

  return (
    <ChatContext.Provider
      value={{
        messages,
        activeChatId,
        isLoading,
        isStreaming,
        history,
        sendMessage,
        stopGeneration,
        editMessage,
        regenerate,
        loadChat,
        clearChat,
        refreshHistory,
        deleteChat,
        renameChat,
        exportChat,
        copyChatToClipboard,
        searchMessages,
        chatCorner,
        setChatCorner,
        isChatOpen,
        setIsChatOpen,
        setMessages,
        setActiveChatId,
        lastError,
        isOffline,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
