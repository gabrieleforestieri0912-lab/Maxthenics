"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search, X, Trash2, History, Plus, ChevronDown, Copy, Check, Pencil, RefreshCw, Download, CheckCheck } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useChatContext } from "../context/ChatContext";
import { useLanguage } from "../context/LanguageContext";
import ChatInput from "./ChatInput";
import ChatMarkdown from "./ChatMarkdown";
import { besideToggle, cornerStyle } from "./ChatToggle";
import { QUICK_SUGGESTIONS } from "../lib/sthenox";

const ChatWidget = () => {
  const { addNotification } = useAuth();
  const { locale, t } = useLanguage();
  const {
    messages, activeChatId, isLoading, isStreaming,
    sendMessage, stopGeneration, editMessage, regenerate,
    clearChat, history, loadChat, deleteChat, renameChat,
    exportChat, copyChatToClipboard, isChatOpen, setIsChatOpen, chatCorner,
    lastError, isOffline,
  } = useChatContext();
  const [showHistory, setShowHistory] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [deleteConfirmId, setDeleteConfirmId] = React.useState<string | null>(null);
  const [editingMessageIndex, setEditingMessageIndex] = useState<number | null>(null);
  const [editingMessageContent, setEditingMessageContent] = useState("");
  const [renamingChatId, setRenamingChatId] = useState<string | null>(null);
  const [renamingChatTitle, setRenamingChatTitle] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearchIndex, setActiveSearchIndex] = useState(0);
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);

  const corner = chatCorner;
  const isBottom = corner.startsWith("bottom");
  const offset = besideToggle(corner);
  const query = searchQuery.trim().toLowerCase();
  const searchResults = query ? messages.flatMap((m, i) => (m.content.toLowerCase().includes(query) ? [i] : [])) : [];
  const activeResult = searchResults[activeSearchIndex];

  /** Chi ha risalito la conversazione resta dov'e': si segue la risposta solo da in fondo. */
  const followRef = useRef(true);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const historyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (historyRef.current && !historyRef.current.contains(event.target as Node)) {
        setShowHistory(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isChatOpen) return;
    followRef.current = true;
    // Sul telefono la tastiera coprirebbe mezza chat appena aperta
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  }, [isChatOpen]);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!isChatOpen || !el) return;
    if (messages[messages.length - 1]?.role === "user") followRef.current = true;
    if (followRef.current) el.scrollTop = el.scrollHeight;
  }, [messages, lastError, isChatOpen]);

  useEffect(() => {
    if (activeResult === undefined) return;
    messagesContainerRef.current?.querySelector(`[data-msg-index="${activeResult}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeResult]);

  const closeSearch = () => {
    setShowSearch(false);
    setSearchQuery("");
  };

  // Esc chiude una cosa per volta, dalla piu' vicina alla chat intera
  useEffect(() => {
    if (!isChatOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (deleteConfirmId) setDeleteConfirmId(null);
      else if (renamingChatId) setRenamingChatId(null);
      else if (showHistory) setShowHistory(false);
      else if (editingMessageIndex !== null) setEditingMessageIndex(null);
      else if (showSearch) {
        setShowSearch(false);
        setSearchQuery("");
      } else {
        setIsChatOpen(false);
        document.getElementById("chat-toggle")?.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isChatOpen, deleteConfirmId, renamingChatId, showHistory, editingMessageIndex, showSearch, setIsChatOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || isStreaming) return;
    if (isOffline) {
      addNotification(t("Sei offline. Riconnettiti per chattare.", "You are offline. Reconnect to chat."), "error");
      return;
    }
    const text = input;
    setInput("");
    cancelEdit();
    await sendMessage(text);
  };

  const handleNewChat = () => {
    clearChat();
    cancelEdit();
    closeSearch();
    setShowHistory(false);
  };

  const handleSelectChat = (chatId: string) => {
    loadChat(chatId);
    cancelEdit();
    closeSearch();
    setShowHistory(false);
  };

  const confirmDelete = async () => {
    if (deleteConfirmId) {
      setDeleteConfirmId(null);
      if (await deleteChat(deleteConfirmId)) addNotification(t("Chat eliminata", "Chat deleted"), "success");
      else addNotification(t("Chat non eliminata. Riprova.", "Chat not deleted. Try again."));
    }
  };

  const startRename = (chatId: string, currentTitle: string) => {
    setRenamingChatId(chatId);
    setRenamingChatTitle(currentTitle);
  };

  const saveRename = async () => {
    if (renamingChatId && renamingChatTitle.trim()) {
      await renameChat(renamingChatId, renamingChatTitle.trim());
    }
    setRenamingChatId(null);
    setRenamingChatTitle("");
  };

  const startEdit = (index: number, content: string) => {
    setEditingMessageIndex(index);
    setEditingMessageContent(content);
  };

  const cancelEdit = () => {
    setEditingMessageIndex(null);
    setEditingMessageContent("");
  };

  const saveEdit = async () => {
    if (editingMessageIndex === null || !editingMessageContent.trim()) return;
    cancelEdit();
    await editMessage(editingMessageIndex, editingMessageContent);
  };

  const copyMessage = async (content: string, index: number) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(index);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch { /* fallback */ }
  };

  const formatTime = (dateStr?: string) => {
    const date = dateStr ? new Date(dateStr) : new Date();
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setActiveSearchIndex(0);
  };

  const navigateSearch = (dir: 'up' | 'down') => {
    if (!searchResults.length) return;
    setActiveSearchIndex(prev => dir === 'down' ? (prev + 1) % searchResults.length : (prev - 1 + searchResults.length) % searchResults.length);
  };

  const handleExportText = async () => {
    await copyChatToClipboard();
    addNotification(t("Chat copiata negli appunti", "Chat copied to clipboard"), "success");
  };

  const handleExportMarkdown = () => {
    const md = exportChat('markdown');
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const title = activeChatId ? history.find(h => h._id === activeChatId)?.title || 'chat' : 'chat';
    a.href = url;
    a.download = `${title.replace(/[^a-zA-Z0-9]/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    addNotification(t("Chat scaricata come Markdown", "Chat downloaded as Markdown"), "success");
  };

  return (
    <>
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmId(null)}
              className="absolute inset-0 bg-zinc-900/40 dark:bg-black/60"
            />
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="relative w-full max-w-[320px] card p-6 shadow-2xl"
            >
              <h3 className="text-lg font-medium text-zinc-900 dark:text-white tracking-tight mb-2">{t("Elimina chat?", "Delete chat?")}</h3>
              <p className="body-copy text-sm mb-6">{t("La conversazione viene cancellata e non si può recuperare.", "The conversation is deleted and cannot be recovered.")}</p>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setDeleteConfirmId(null)} className="btn-secondary-sm">{t("Annulla", "Cancel")}</button>
                <button onClick={confirmDelete} className="btn-primary-sm">{t("Elimina", "Delete")}</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isChatOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40"
              onClick={() => setIsChatOpen(false)}
            />
            <motion.div
              key="chat-panel"
              role="dialog"
              aria-label={t("Chat con Sthenox", "Chat with Sthenox")}
              initial={{ opacity: 0, y: isBottom ? 20 : -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: isBottom ? 20 : -20, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="fixed z-50 w-[calc(100vw-2.5rem)] sm:w-[380px] h-[560px] bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 rounded-2xl shadow-xl flex flex-col overflow-hidden"
              style={{ ...cornerStyle(corner, offset), maxHeight: `calc(100dvh - ${offset + 16}px)`, transformOrigin: corner.replace("-", " ") }}
            >
              {/* ── Header ── */}
              <div className="px-4 py-3 shrink-0 border-b border-zinc-200 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Image
                      src="/maxthenics.png"
                      alt="Sthenox"
                      width={32}
                      height={32}
                      className="h-8 w-8 rounded-xl object-contain shrink-0"
                    />
                    <div className="flex flex-col">
                      <span className="text-[13px] font-medium text-zinc-900 dark:text-white tracking-tight leading-none">Sthenox AI</span>
                      <span className="text-[13px] text-zinc-500 font-medium mt-0.5" role="status">
                        {isStreaming ? t("Sthenox sta scrivendo…", "Sthenox is typing…") : (messages.length > 0 ? messages.length === 1 ? t("1 messaggio", "1 message") : `${messages.length} ${t("messaggi", "messages")}` : t("In linea", "Online"))}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5">
                    <div ref={historyRef} className="relative">
                      <button onClick={() => setShowHistory(!showHistory)} aria-label={t("Cronologia chat", "Chat history")} className={`p-2 rounded-xl transition-colors duration-300 ease-out ${showHistory ? 'bg-red-600/20 text-red-500' : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-900/5 dark:hover:text-white dark:hover:bg-white/5'}`}>
                        <History size={15} />
                      </button>
                      <AnimatePresence>
                        {showHistory && (
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-xl shadow-xl overflow-hidden z-[70]"
                          >
                            <div className="p-2 border-b border-zinc-200 dark:border-white/[0.04]">
                              <button onClick={handleNewChat} className="w-full flex items-center gap-3 p-2.5 hover:bg-zinc-900/5 dark:hover:bg-white/5 rounded-xl text-xs font-medium text-zinc-900 dark:text-white transition-colors duration-300 ease-out group">
                                <Plus size={15} aria-hidden /> {t("Nuova Chat", "New Chat")}
                              </button>
                            </div>
                            <div className="max-h-[300px] overflow-y-auto p-1.5 scrollbar-hide">
                              {history.length === 0 ? (
                                <p className="p-4 text-[13px] text-zinc-500 dark:text-zinc-600 text-center font-medium">{t("Nessuna cronologia", "No history")}</p>
                              ) : (
                                history.map((chat) => (
                                  <div key={chat._id} className="relative group/item">
                                    {renamingChatId === chat._id ? (
                                      <input value={renamingChatTitle} onChange={(e) => setRenamingChatTitle(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') saveRename(); }} onBlur={saveRename} autoFocus aria-label={t("Nuovo titolo", "New title")} className="my-1 w-full rounded-lg border border-red-500/30 bg-zinc-200 px-3 py-2 text-[13px] text-zinc-900 outline-none dark:bg-zinc-800 dark:text-white" />
                                    ) : (
                                      <>
                                        <button onClick={() => handleSelectChat(chat._id)} className={`w-full text-left p-3 rounded-xl text-[13px] transition-colors duration-300 ease-out hover:bg-zinc-900/[0.03] dark:hover:bg-white/[0.03] ${activeChatId === chat._id ? 'bg-red-600/[0.06] border border-red-500/20 text-red-600 dark:text-red-400' : 'text-zinc-500 dark:text-zinc-400 border border-transparent'}`}>
                                          <div className="font-medium truncate pr-16">{chat.title || t('Nuova Conversazione', 'New Conversation')}</div>
                                          <div className="text-[13px] opacity-60 mt-1 font-medium">{new Date(chat.updatedAt).toLocaleDateString(locale === 'en' ? 'en-US' : 'it-IT')}</div>
                                        </button>
                                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                                          <button onClick={() => startRename(chat._id, chat.title)} aria-label={t("Rinomina", "Rename")} className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out"><Pencil size={13} /></button>
                                          <button onClick={() => setDeleteConfirmId(chat._id)} aria-label={t("Elimina", "Delete")} className="p-1.5 text-zinc-500 hover:text-red-500 transition-colors duration-300 ease-out"><Trash2 size={13} /></button>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                ))
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <button onClick={() => setIsChatOpen(false)} aria-label={t("Chiudi chat", "Close chat")} className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-900/5 dark:hover:text-white dark:hover:bg-white/5 transition-colors duration-300 ease-out">
                      <X size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {/* ── Messages ── */}
              <div
                ref={messagesContainerRef}
                role="log"
                aria-live="polite"
                aria-busy={isStreaming}
                onScroll={(e) => { const el = e.currentTarget; followRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; }}
                aria-label={t("Conversazione con Sthenox", "Conversation with Sthenox")}
                className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-4 scrollbar-hide overscroll-contain"
              >
                {isOffline && (
                  <div role="alert" className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-[13px] font-medium text-amber-600 dark:text-amber-400">
                    {t("Sei offline. Le risposte riprenderanno alla riconnessione.", "You are offline. Answers will resume on reconnect.")}
                  </div>
                )}
                {messages.length === 0 && !isLoading ? (
                  <div className="flex flex-col justify-end h-full">
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
                      <h2 className="text-xl font-medium text-zinc-900 dark:text-white tracking-tight mb-1">
                        {t("Su cosa ti stai allenando?", "What are you working on?")}
                      </h2>
                      <p className="text-zinc-500 text-sm">{t("Scegli un argomento o scrivi la tua domanda", "Pick a topic or write your question")}</p>
                    </motion.div>
                    <div className="grid gap-1.5 w-full">
                      {QUICK_SUGGESTIONS.map(([it, en]) => (
                        <button type="button" key={it}
                          onClick={() => { if (!isLoading && !isStreaming && !isOffline) sendMessage(t(it, en)); }}
                          disabled={isLoading || isStreaming || isOffline}
                          className="px-3 py-2.5 border border-zinc-200 dark:border-white/10 rounded-lg text-left text-sm text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-white/25 transition-smooth disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                        >
                          {t(it, en)}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, i) => {
                      const isEditing = editingMessageIndex === i;
                      return (
                        <motion.div
                          key={msg.id || i}
                          data-msg-index={i}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} ${activeResult === i ? 'ring-2 ring-red-500/20 rounded-2xl' : ''}`}
                        >
                          <div className={`max-w-[85%] min-w-0 ${msg.role === "user" ? "text-right" : "text-left"}`}>
                            {isEditing ? (
                              <div className="space-y-2">
                                <textarea value={editingMessageContent} onChange={(e) => setEditingMessageContent(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveEdit(); } }} autoFocus aria-label={t("Modifica messaggio", "Edit message")} className="w-full bg-white dark:bg-zinc-800 border border-red-500/30 text-zinc-900 dark:text-white px-3 py-2 rounded-2xl text-xs outline-none resize-none" rows={2} />
                                <div className="flex items-center gap-2 justify-end">
                                  <button onClick={cancelEdit} className="text-[13px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out">{t("Annulla", "Cancel")}</button>
                                  <button onClick={saveEdit} className="btn-primary px-3 py-1 text-[13px]"><CheckCheck size={10} /> {t("Rigenera", "Regenerate")}</button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div className={`px-4 py-3 text-[13px] leading-relaxed break-words ${
                                  msg.role === "user"
                                    ? "bg-red-600 text-white [&_p]:text-inherit rounded-2xl rounded-tr-md"
                                    : "bg-zinc-900/[0.04] dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.06] text-zinc-700 dark:text-zinc-200 rounded-2xl rounded-tl-md"
                                }`}>
                                  <ChatMarkdown content={msg.content} />
                                </div>
                                {!msg.isStreaming && (
                                  <div className={`flex items-center gap-1.5 mt-1.5 px-1 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                    <span className="text-xs text-zinc-500 font-medium">{formatTime(msg.createdAt)}</span>
                                    <span className="text-zinc-300 dark:text-zinc-800">·</span>
                                    <button onClick={() => copyMessage(msg.content, i)} className="p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out" title={t("Copia", "Copy")}>{copiedMessageId === i ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}</button>
                                    {msg.role === "user" && !isLoading && <button onClick={() => startEdit(i, msg.content)} className="p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out" title={t("Modifica", "Edit")}><Pencil size={13} /></button>}
                                    {msg.role === "assistant" && !isLoading && !isStreaming && i === messages.length - 1 && <button onClick={() => regenerate()} className="p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out" title={t("Rigenera", "Regenerate")}><RefreshCw size={13} /></button>}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                    {isLoading && !messages[messages.length - 1]?.isStreaming && (
                      <div className="flex justify-start">
                        <div className="bg-zinc-900/[0.04] dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.06] px-4 py-3 rounded-2xl rounded-tl-md flex items-center gap-2">
                          {[0, 1, 2].map((i) => <motion.span key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }} className="w-1.5 h-1.5 bg-red-600 rounded-full" />)}
                          {isStreaming && <span className="text-xs text-zinc-500 font-medium ml-1" role="status">{t("Sthenox sta scrivendo…", "Sthenox is typing…")}</span>}
                        </div>
                      </div>
                    )}
                    {lastError && !isLoading && (
                      <div role="alert" className="flex items-center justify-between gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-[13px] font-medium text-red-600 dark:text-red-400">
                        <span>{lastError.text}</span>
                        {lastError.retryable && <button
                          type="button"
                          onClick={() => regenerate()}
                          className="flex shrink-0 items-center gap-1 rounded-xl bg-red-600 px-3 py-1.5 text-[13px] font-medium text-white hover:bg-red-700 transition-colors duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                        >
                          <RefreshCw size={12} aria-hidden /> {t("Riprova", "Retry")}
                        </button>}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* ── Footer / Input ── */}
              <div className="px-3 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] relative">
                <ChatInput
                  value={input}
                  onChange={setInput}
                  onSend={handleSend}
                  onStop={stopGeneration}
                  isLoading={isLoading}
                  isStreaming={isStreaming}
                  placeholder={t("Chiedi qualsiasi cosa", "Ask anything")}
                  compact
                  textareaRef={inputRef}
                  onPlus={handleNewChat}
                  plusLabel={t("Nuova chat", "New chat")}
                />
                <div className="flex items-center justify-between mt-2 px-1">
                  <div className="flex items-center gap-2">
                    {messages.length > 0 && (
                      <>
                        <button onClick={() => (showSearch ? closeSearch() : setShowSearch(true))} className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white font-medium transition-colors duration-300 ease-out flex items-center gap-1">{showSearch ? <X size={13} /> : <Search size={13} />} {t("Cerca", "Search")}</button>
                        <button onClick={handleExportText} className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white font-medium transition-colors duration-300 ease-out flex items-center gap-1"><Copy size={13} /> {t("Copia", "Copy")}</button>
                        <button onClick={handleExportMarkdown} className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white font-medium transition-colors duration-300 ease-out flex items-center gap-1"><Download size={13} /> .md</button>
                      </>
                    )}
                  </div>
                </div>
                {showSearch && (
                  <div className="mt-2">
                    <input autoFocus type="text" value={searchQuery} onChange={(e) => handleSearch(e.target.value)} placeholder={t("Cerca nei messaggi...", "Search messages...")} className="w-full bg-zinc-900/[0.03] dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.06] text-zinc-900 dark:text-white px-3 py-2 rounded-xl text-[13px] outline-none focus:border-red-500/30 focus:bg-zinc-900/[0.06] dark:focus:bg-white/[0.06] transition-colors" />
                    {searchResults.length > 0 && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[13px] text-zinc-500 font-medium">{activeSearchIndex + 1}/{searchResults.length}</span>
                        <button onClick={() => navigateSearch('up')} aria-label={t("Risultato precedente", "Previous result")} className="p-1 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-900/5 dark:hover:text-white dark:hover:bg-white/5 rounded-lg transition-colors duration-300 ease-out"><ChevronDown size={11} className="rotate-180" /></button>
                        <button onClick={() => navigateSearch('down')} aria-label={t("Risultato successivo", "Next result")} className="p-1 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-900/5 dark:hover:text-white dark:hover:bg-white/5 rounded-lg transition-colors duration-300 ease-out"><ChevronDown size={11} /></button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatWidget;
