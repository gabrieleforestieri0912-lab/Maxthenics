'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { safeJsonParse } from '../lib/safeJson';
import { useHydrated } from '../lib/useHydrated';
import { getProgramByIdList } from '../data/programs';

export interface CartItem {
  id: string;
  title: string;
  price: number;
  image?: string;
  quantity: number;
  stripePriceId?: string;
  level?: string;
  description?: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [saved, setCartItems] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      const parsed = safeJsonParse<unknown>(localStorage.getItem('cart'), []);
      // Il carrello può essere vecchio: prezzo e copertina sono quelli di oggi.
      return Array.isArray(parsed)
        ? (parsed as CartItem[]).map((item) => {
            const program = getProgramByIdList(item.id);
            return { ...item, price: program?.price ?? item.price, image: program?.image ?? item.image };
          })
        : [];
    }
    return [];
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cart', JSON.stringify(saved));
    }
  }, [saved]);

  // Il server non conosce il carrello: compare appena finita l'idratazione
  const hydrated = useHydrated();
  const cartItems = hydrated ? saved : [];

  // I programmi sono beni digitali unici: un articolo già presente non viene duplicato.
  const addToCart = (item: Omit<CartItem, 'quantity'>) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === item.id);
      if (existingItem) {
        return prevItems;
      }
      return [...prevItems, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
