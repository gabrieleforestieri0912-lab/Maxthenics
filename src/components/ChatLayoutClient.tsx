"use client";
import { useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import ChatToggle from './ChatToggle';
import ChatWidget from './ChatWidget';

function ChatLayoutInner() {
  const location = useLocation();

  // Niente minichat sulla landing e nel carrello
  if (location.pathname === '/' || location.pathname === '/cart') return null;

  return (
    <>
      <ChatToggle />
      <ChatWidget />
    </>
  );
}

export default function ChatLayoutClient() {
  // true solo nel client dopo l'hydrate, senza setState in un effect
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  // Prima dell'hydrate (e senza router) non renderizzare nulla
  if (!mounted) return null;

  return <ChatLayoutInner />;
}
