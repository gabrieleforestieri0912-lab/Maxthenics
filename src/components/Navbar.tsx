
"use client";

import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  Menu,
  X,
  LogOut,
  Plus,
  ShoppingCart,
  User as UserIcon,
  ChevronDown,
  Layout,
  ClipboardList,
  Users,
  Dumbbell,
} from "lucide-react";
import Image from "next/image";
import { useLanguage } from "../context/LanguageContext";
import { PAYMENTS_ENABLED } from "../config/beta";

interface NavLink {
  name: string;
  to: string;
}

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const { user, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { cartCount } = useCart();

  const { t } = useLanguage();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Blocca lo scroll quando il menu è aperto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const accountLinks = [
    { name: "Dashboard", to: "/dashboard", icon: Layout },
    { name: t("Il mio programma", "My program"), to: "/my-program", icon: ClipboardList },
    { name: t("I miei workout", "My workouts"), to: "/my-workouts", icon: Dumbbell },
    { name: t("Crea programma", "Create program"), to: "/create", icon: Plus },
    ...(PAYMENTS_ENABLED ? [{ name: "Calisthenics Room", to: "/calisthenics-room", icon: Users }] : []),
  ];
  const signOut = () => {
    setUserMenuOpen(false);
    setIsOpen(false);
    logout();
    navigate("/login");
  };

  const navLinks: NavLink[] = [
    { name: t("Funzionalità", "Features"), to: "/#features" },
    ...(PAYMENTS_ENABLED ? [{ name: t("Piani", "Plans"), to: "/#pricing" }] : []),
    { name: t("Programmi", "Programs"), to: "/programs" },
    { name: t("Guida", "Guide"), to: "/guide" },
  ];

  const cart = PAYMENTS_ENABLED && (
    <Link
      to="/cart"
      aria-label={t(`Carrello, ${cartCount} programmi`, `Cart, ${cartCount} programs`)}
      onClick={() => setIsOpen(false)}
      className="btn-ghost relative h-11 w-11"
    >
      <ShoppingCart size={20} aria-hidden />
      {cartCount > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-semibold tabular-nums text-white">
          {cartCount}
        </span>
      )}
    </Link>
  );

  return (
    <>
      <nav className="fixed inset-x-0 top-0 z-50 border-b hairline bg-zinc-50/95 dark:bg-zinc-950/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setIsOpen(false)}>
            <Image src="/maxthenics.png" alt="" width={28} height={28} className="h-7 w-auto" priority />
            <span className="text-lg font-semibold text-zinc-900 dark:text-white" style={{ fontStretch: "116%" }}>Maxthenics</span>
          </Link>

          <div className="hidden items-center gap-1 nav:flex">
            {navLinks.map((link) => (
              <Link key={link.name} to={link.to} className="btn-ghost h-11 px-3 text-[15px] font-medium">
                {link.name}
              </Link>
            ))}
            {cart}
            {authLoading ? (
              <div aria-hidden="true" className="ml-2 h-10 w-24 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
            ) : user ? (
              <div className="relative ml-2" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  aria-expanded={userMenuOpen}
                  aria-label={t("Menu account", "Account menu")}
                  className="btn-ghost h-11 gap-1.5 px-2"
                >
                  {user.avatar ? (
                    <Image src={user.avatar} alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 dark:bg-zinc-800">
                      <UserIcon size={16} aria-hidden />
                    </span>
                  )}
                  <ChevronDown size={16} aria-hidden className={`transition-smooth ${userMenuOpen ? "rotate-180" : ""}`} />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-13 w-60 rounded-xl border hairline bg-white p-2 shadow-lg shadow-black/10 dark:bg-zinc-900">
                    <div className="border-b hairline px-3 pb-3 pt-2">
                      <p className="truncate text-[15px] font-semibold text-zinc-900 dark:text-white">{user.name}</p>
                      <p className="truncate text-sm">{user.email}</p>
                    </div>
                    <div className="pt-2">
                      {accountLinks.map(({ name, to, icon: Icon }) => (
                        <Link key={to} to={to} onClick={() => setUserMenuOpen(false)} className="btn-ghost h-11 w-full justify-start gap-3 px-3 text-[15px] font-medium">
                          <Icon size={18} aria-hidden />
                          {name}
                        </Link>
                      ))}
                      <button type="button" onClick={signOut} className="btn-ghost h-11 w-full justify-start gap-3 px-3 text-[15px] font-medium">
                        <LogOut size={18} aria-hidden />
                        {t("Esci", "Log out")}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary ml-2 h-10 px-4 text-[15px]">
                {t("Accedi", "Log in")}
              </Link>
            )}
          </div>

          <div className="flex items-center gap-1 nav:hidden">
            {cart}
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-label={isOpen ? t("Chiudi menu", "Close menu") : t("Apri menu", "Open menu")}
              className="btn-ghost h-11 w-11"
            >
              {isOpen ? <X size={24} aria-hidden /> : <Menu size={24} aria-hidden />}
            </button>
          </div>
        </div>
      </nav>

      {isOpen && (
        <div className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-zinc-50 px-4 pb-8 pt-20 dark:bg-zinc-950 sm:px-6 nav:hidden">
          <ul className="grow">
            {[...navLinks, ...(user ? accountLinks : [])].map((link) => (
              <li key={link.name} className="border-b hairline">
                <Link to={link.to} onClick={() => setIsOpen(false)} className="block py-4 text-xl font-semibold text-zinc-900 dark:text-white">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
          {!authLoading && (
            <div className="pt-8">
              {user ? (
                <>
                  <p className="truncate pb-3 text-[15px]">{user.email}</p>
                  <button type="button" onClick={signOut} className="btn-secondary h-12 w-full text-base">
                    {t("Esci", "Log out")}
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setIsOpen(false)} className="btn-primary h-12 w-full text-base">
                  {t("Accedi", "Log in")}
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default Navbar;
