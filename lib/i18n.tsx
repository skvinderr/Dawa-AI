"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import en from "@/locales/en.json";
import hi from "@/locales/hi.json";

export type Language = "en" | "hi";
export type UserRole = "citizen" | "shopkeeper" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  ownerName?: string;
  role: UserRole;
  phone?: string;
  email?: string;
  category?: string;
  rawCategory?: string;
  age?: number;
  annualIncome?: number;
  district?: string;
  condition?: string;
  scheme?: string;
  hasChronicCondition?: boolean;
  savedTotal?: number;
  isDemoAccount?: boolean;
  storeId?: string;
  storeName?: string;
  storeType?: string;
  license?: string;
  area?: string;
  designation?: string;
  department?: string;
  jurisdiction?: string;
}

const translations = { en, hi };

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  currentUser: AuthUser | null;
  isLoggedIn: boolean;
  login: (user: AuthUser) => void;
  logout: () => void;
  refreshAuth: () => Promise<void>;
  t: (keyPath: string) => string;
  dict: typeof en;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [role, setRoleState] = useState<UserRole>("citizen");
  const [currentUser, setCurrentUserState] = useState<AuthUser | null>(null);
  const [isLoggedIn, setIsLoggedInState] = useState<boolean>(false);

  const syncLocalAuth = (user: AuthUser) => {
    localStorage.setItem("dawaasetu_auth_user", JSON.stringify(user));
    localStorage.setItem("dawaasetu_role", user.role);
    if (user.role === "citizen") {
      localStorage.setItem("dawaasetu_user", JSON.stringify(user));
    } else if (user.role === "shopkeeper") {
      localStorage.setItem("dawaasetu_store", JSON.stringify(user));
    } else if (user.role === "admin") {
      localStorage.setItem("dawaasetu_admin", JSON.stringify(user));
    }
  };

  const refreshAuth = async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      if (data.authenticated && data.user) {
        setCurrentUserState(data.user);
        setIsLoggedInState(true);
        setRoleState(data.user.role);
        syncLocalAuth(data.user);
        return;
      }
    } catch {
      // Fallback to localStorage only if API temporarily unreachable
    }
  };

  useEffect(() => {
    // 1. Language persistence
    const savedLang = localStorage.getItem("dawaasetu_lang") as Language;
    if (savedLang === "en" || savedLang === "hi") {
      setLanguageState(savedLang);
    }

    // 2. Hydrate cached UI quickly, then sync authoritative session from PostgreSQL cookie
    const savedAuth = localStorage.getItem("dawaasetu_auth_user");
    if (savedAuth) {
      try {
        const parsed = JSON.parse(savedAuth);
        setCurrentUserState(parsed);
        setIsLoggedInState(true);
        if (parsed.role) {
          setRoleState(parsed.role);
        }
      } catch (e) {
        console.warn("Failed to parse saved auth user:", e);
      }
    }

    refreshAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("dawaasetu_lang", lang);
  };

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    localStorage.setItem("dawaasetu_role", newRole);
  };

  const login = (user: AuthUser) => {
    setCurrentUserState(user);
    setIsLoggedInState(true);
    setRoleState(user.role);
    syncLocalAuth(user);
  };

  const logout = () => {
    setCurrentUserState(null);
    setIsLoggedInState(false);
    setRoleState("citizen");
    fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    localStorage.removeItem("dawaasetu_auth_user");
    localStorage.removeItem("dawaasetu_user");
    localStorage.removeItem("dawaasetu_store");
    localStorage.removeItem("dawaasetu_admin");
    localStorage.removeItem("dawaasetu_role");
  };

  const dict = translations[language] || en;

  const t = (keyPath: string): string => {
    const keys = keyPath.split(".");
    let current: any = dict;
    for (const k of keys) {
      if (current && typeof current === "object" && k in current) {
        current = current[k];
      } else {
        // Fallback to English
        let fallback: any = en;
        for (const fb of keys) {
          if (fallback && typeof fallback === "object" && fb in fallback) {
            fallback = fallback[fb];
          } else {
            return keyPath;
          }
        }
        return typeof fallback === "string" ? fallback : keyPath;
      }
    }
    return typeof current === "string" ? current : keyPath;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        role,
        setRole,
        currentUser,
        isLoggedIn,
        login,
        logout,
        refreshAuth,
        t,
        dict,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useTranslation must be used within a LanguageProvider");
  }
  return context;
}
