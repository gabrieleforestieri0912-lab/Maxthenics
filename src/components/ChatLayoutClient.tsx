"use client";
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useChatContext } from '../context/ChatContext';
import { useHydrated } from '../lib/useHydrated';
import ChatToggle from './ChatToggle';
import ChatWidget from './ChatWidget';

// Niente minichat sulla landing, nel carrello, durante l'accesso e nella chat a tutta pagina
const HIDDEN_PATHS = ['/', '/cart', '/chat', '/login', '/register', '/welcome', '/forgot-password', '/reset-password', '/auth/callback'];

function ChatLayoutInner() {
  const { pathname } = useLocation();
  const { setIsChatOpen } = useChatContext();
  const hidden = HIDDEN_PATHS.includes(pathname);

  useEffect(() => {
    if (hidden) setIsChatOpen(false);
  }, [hidden, setIsChatOpen]);

  if (hidden) return null;

  return (
    <>
      <ChatWidget />
      <ChatToggle />
    </>
  );
}

export default function ChatLayoutClient() {
  const mounted = useHydrated();

  if (!mounted) return null;

  return <ChatLayoutInner />;
}
