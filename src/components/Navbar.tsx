
"use client";

import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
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
  Crown,
  Dumbbell,
} from "lucide-react";
import Image from "next/image";
import { useLanguage } from "../context/LanguageContext";
import { PAYMENTS_ENABLED } from "../config/beta";
import { useTheme } from "../context/ThemeContext";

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

  // ── Scroll-driven shrink ──
  const [scrolled, setScrolled] = useState(false);
  const { t } = useLanguage();
  const { theme } = useTheme();
  const dark = theme === "dark";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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

  const navLinks: NavLink[] = [
    { name: t("Funzionalità", "Features"), to: "/#features" },
    ...(PAYMENTS_ENABLED ? [{ name: t("Piani", "Plans"), to: "/#pricing" }] : []),
    { name: t("Programmi", "Programs"), to: "/programs" },
    { name: t("Guida", "Guide"), to: "/guide" },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="fixed top-0 left-0 right-0 z-50 flex justify-center pointer-events-none"
      >
        <motion.div
          animate={{
            maxWidth: scrolled ? 880 : 1024,
            marginTop: scrolled ? 16 : 12,
            paddingLeft: scrolled ? 16 : 24,
            paddingRight: scrolled ? 16 : 24,
            boxShadow: scrolled
              ? dark ? "0 10px 40px rgba(0,0,0,0.8)" : "0 10px 30px rgba(0,0,0,0.12)"
              : dark ? "0 20px 60px rgba(0,0,0,0.6)" : "0 20px 50px rgba(0,0,0,0.10)",
            backgroundColor: scrolled
              ? dark ? "rgba(9,9,9,0.95)" : "rgba(255,255,255,0.92)"
              : dark ? "rgba(9,9,9,0.85)" : "rgba(255,255,255,0.80)",
          }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          style={{ borderRadius: 24 }}
          className="w-full backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 pointer-events-auto"
        >
          <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <div className="shrink-0 relative z-50">
            <Link
              to="/"
              className="group flex items-center space-x-2"
              onClick={() => setIsOpen(false)}
            >
              <Image
                src="/maxthenics.png"
                alt="Maxthenics"
                width={28}
                height={28}
                className="h-7 w-auto"
                priority
              />
              <span className="text-base sm:text-xl font-black tracking-tighter text-zinc-900 group-hover:text-red-500 transition-colors duration-300 ease-out dark:text-white">
                MAX
                <span className="text-red-600 group-hover:text-zinc-900 transition-colors duration-300 ease-out dark:group-hover:text-white">
                  THENICS
                </span>
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden nav:flex items-center space-x-5 lg:space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.to}
                className="text-[13px] font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out relative group px-2 py-1"
              >
                {link.name}
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-red-600 transition-all duration-300 ease-out group-hover:w-full"></span>
              </Link>
            ))}

            {/* Cart Icon */}
            {PAYMENTS_ENABLED && (
            <Link
              to="/cart"
              className="relative p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-all duration-300 ease-out"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 bg-linear-to-tr from-red-600 to-orange-500 text-white text-[9px] font-black h-4 w-4 flex items-center justify-center rounded-full border-2 border-white dark:border-zinc-950 shadow-[0_0_10px_rgba(220,38,38,0.5)]"
                >
                  {cartCount}
                </span>
              )}
            </Link>
            )}

            {authLoading ? (
              <div aria-hidden="true" className="h-8 w-[84px] animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
            ) : user ? (
              <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-1.5 pl-3 lg:pl-4 border-l border-zinc-200 dark:border-white/10"
                  >
                    <div className="flex items-center gap-1.5">
                      {user.avatar ? (
                        <Image
                          src={user.avatar}
                          alt={user.name}
                          width={28}
                          height={28}
                          className="w-7 h-7 rounded-full object-cover border-2 border-red-500 shadow-[0_0_10px_rgba(220,38,38,0.4)]"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center border-2 border-red-500 shadow-[0_0_10px_rgba(220,38,38,0.4)]">
                          <UserIcon className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                        </div>
                      )}
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 transition-transform ${userMenuOpen ? "rotate-180" : ""}`}
                      />
                    </div>
                  </button>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 top-10 mt-1 w-52 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
                    >
                      <div className="p-4 border-b border-zinc-200 dark:border-white/10">
                        <p className="font-bold text-zinc-900 dark:text-white text-sm">
                          {user.name}
                        </p>
                        <p className="text-xs text-zinc-500">{user.email}</p>
                      </div>
                      <div className="p-2">
                        <Link
                          to="/my-program"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 p-3 hover:bg-zinc-900/5 dark:hover:bg-white/5 rounded-xl transition-colors duration-300 ease-out"
                        >
                          <Layout className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                          <span className="text-sm text-zinc-600 dark:text-zinc-300">
                            {t("Il mio Programma", "My Program")}
                          </span>
                        </Link>
                        <Link
                          to="/my-workouts"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 p-3 hover:bg-zinc-900/5 dark:hover:bg-white/5 rounded-xl transition-colors duration-300 ease-out"
                        >
                          <Dumbbell className="w-4 h-4 text-red-500" />
                          <span className="text-sm text-zinc-600 dark:text-zinc-300">
                            {t("I Miei Workout", "My Workouts")}
                          </span>
                        </Link>
                        <Link
                          to="/create"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 p-3 hover:bg-zinc-900/5 dark:hover:bg-white/5 rounded-xl transition-colors duration-300 ease-out"
                        >
                          <Plus className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                          <span className="text-sm text-zinc-600 dark:text-zinc-300">
                            {t("Crea Programma", "Create Program")}
                          </span>
                        </Link>
                        {PAYMENTS_ENABLED && (
                        <Link
                          to="/calisthenics-room"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 p-3 hover:bg-zinc-900/5 dark:hover:bg-white/5 rounded-xl transition-colors duration-300 ease-out"
                        >
                          <Crown className="w-4 h-4 text-red-500" />
                          <span className="text-sm text-zinc-600 dark:text-zinc-300">
                            {t("Coaching Elite", "Elite Coaching")}
                          </span>
                        </Link>
                        )}
                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            logout();
                            navigate("/login");
                          }}
                          className="w-full flex items-center gap-3 p-3 hover:bg-red-600/10 rounded-xl transition-colors duration-300 ease-out text-left"
                        >
<LogOut className="w-4 h-4 text-red-500" />
                          <span className="text-sm text-red-500">{t("Esci", "Logout")}</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-red-600 hover:bg-red-500 text-white px-5 py-2 rounded-xl font-bold text-xs transition-all duration-300 ease-out hover:shadow-[0_0_20px_rgba(220,38,38,0.4)] hover:-translate-y-0.5"
              >
                {t("ACCEDI", "LOGIN")}
              </Link>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex nav:hidden items-center gap-2 relative z-50">
            {PAYMENTS_ENABLED && (
            <Link
              to="/cart"
              className="relative p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-300 ease-out"
              onClick={() => setIsOpen(false)}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-red-600 text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full border-2 border-white dark:border-zinc-950">
                  {cartCount}
                </span>
              )}
            </Link>
            )}
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white p-2 transition-transform duration-300 ease-out active:scale-90"
              aria-expanded={isOpen}
            >
              {isOpen ? (
                <X className="h-7 w-7 text-zinc-900 dark:text-white" />
              ) : (
                <Menu className="h-7 w-7" />
              )}
            </button>
          </div>
          </div>
        </motion.div>
      </motion.nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 nav:hidden bg-zinc-50 dark:bg-zinc-950 overflow-y-auto">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(220,38,38,0.1)_0%,transparent_50%)] pointer-events-none" />

          <div className="relative z-10 min-h-screen flex flex-col">
            <div className="flex-1 px-6 pt-24 pb-4 space-y-1">
              {navLinks.map((link) => (
                <div key={link.name}>
                  <Link
                    to={link.to}
                    className="block py-3 text-2xl sm:text-3xl font-black text-zinc-900 hover:text-red-500 transition-colors duration-300 ease-out uppercase tracking-tighter dark:text-white"
                    onClick={() => setIsOpen(false)}
                  >
                    {link.name}
                  </Link>
                </div>
              ))}
            </div>

            <div className="sticky bottom-0 px-6 pb-8 space-y-4 bg-zinc-50 dark:bg-zinc-950">
              {authLoading ? (
                <div aria-hidden="true" className="h-[132px] animate-pulse rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
              ) : user ? (
                  <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-zinc-200 dark:bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-300 dark:border-white/5 shrink-0">
                        <UserIcon size={18} className="text-zinc-500 dark:text-zinc-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[9px] font-black text-red-500 uppercase tracking-widest leading-none mb-0.5">
                          {t("Livello Atleta", "Athlete Level")}
                        </p>
                        <p className="text-base font-bold text-zinc-900 dark:text-white truncate">
                          {user.name}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <Link
                        to="/create"
                        className="flex items-center justify-center gap-2 py-3 bg-zinc-900/5 hover:bg-zinc-900/10 text-zinc-900 rounded-xl text-[11px] font-bold border border-zinc-200 dark:border-white/10 transition-all duration-300 ease-out dark:bg-white/5 dark:hover:bg-white/10 dark:text-white"
                        onClick={() => setIsOpen(false)}
                      >
                        <Plus size={15} />
                        {t("CREA", "CREATE")}
                      </Link>
                      <Link
                        to="/my-workouts"
                        className="flex items-center justify-center gap-2 py-3 bg-red-600/10 hover:bg-red-600/20 text-red-400 rounded-xl text-[11px] font-bold border border-red-500/20 transition-all duration-300 ease-out"
                        onClick={() => setIsOpen(false)}
                      >
                        <Dumbbell size={15} />
                        {t("WORKOUT", "WORKOUTS")}
                      </Link>
                      <button
                        onClick={() => {
                          logout();
                          setIsOpen(false);
                        }}
                        className="col-span-2 flex items-center justify-center gap-2 py-3 bg-red-600/10 text-red-500 rounded-xl text-[11px] font-bold border border-red-500/20 transition-all"
                      >
                        <LogOut size={15} />
                        {t("LOGOUT", "LOGOUT")}
                      </button>
                    </div>
                  </div>
              ) : (
                <div>
                  <Link
                    to="/login"
                    className="block w-full text-center bg-red-600 hover:bg-red-500 text-white py-4 rounded-2xl font-black text-base uppercase tracking-widest shadow-2xl shadow-red-900/40 transition-colors duration-300 ease-out"
                    onClick={() => setIsOpen(false)}
                  >
                    {t("Inizia Ora", "Start Now")}
                  </Link>
                </div>
              )}
              <p className="text-center text-[10px] text-zinc-600 font-black uppercase tracking-[0.4em]">
                Maxthenics
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}

export default Navbar;

