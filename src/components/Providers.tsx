"use client";

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { ChatProvider } from '../context/ChatContext';
import { LanguageProvider } from '../context/LanguageContext';
import { ThemeProvider } from '../context/ThemeContext';
import { BrowserRouter, StaticRouter } from 'react-router-dom';
import ScrollToTop from './ScrollToTop';
import NotificationRenderer from './NotificationRenderer';

/** Sul server l'indirizzo lo da' Next; nel browser BrowserRouter riprende lo stesso HTML. */
function Router({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (typeof window === 'undefined') return <StaticRouter location={pathname}>{children}</StaticRouter>;
  return <BrowserRouter>{children}</BrowserRouter>;
}

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
    <LanguageProvider>
    <AuthProvider>
      <CartProvider>
        <ChatProvider>
          <Router>
            <ScrollToTop />
            {children}
            <NotificationRenderer />
          </Router>
        </ChatProvider>
      </CartProvider>
    </AuthProvider>
    </LanguageProvider>
    </ThemeProvider>
  );
}
