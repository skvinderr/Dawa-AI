"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import en from "@/locales/en.json";
import hi from "@/locales/hi.json";

export type Language = "en" | "hi";
export type UserRole = "citizen" | "shopkeeper" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  phone?: string;
  category?: string;
  age?: number;
  condition?: string;
  scheme?: string;
  savedTotal?: number;
  storeName?: string;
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
  t: (keyPath: string) => string;
  dict: typeof en;
  // Accessibility
  isLargeText: boolean;
  toggleLargeText: () => void;
  isHighContrast: boolean;
  toggleHighContrast: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [role, setRoleState] = useState<UserRole>("citizen");
  const [currentUser, setCurrentUserState] = useState<AuthUser | null>(null);
  const [isLoggedIn, setIsLoggedInState] = useState<boolean>(false);
  const [isLargeText, setIsLargeTextState] = useState<boolean>(false);
  const [isHighContrast, setIsHighContrastState] = useState<boolean>(false);

  useEffect(() => {
    // 1. Language persistence
    const savedLang = localStorage.getItem("dawaasetu_lang") as Language;
    if (savedLang === "en" || savedLang === "hi") {
      setLanguageState(savedLang);
    }

    // 2. Auth user persistence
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
    } else {
      // Check legacy persona saves if present
      const citizenUser = localStorage.getItem("dawaasetu_user");
      const storeUser = localStorage.getItem("dawaasetu_store");
      const adminUser = localStorage.getItem("dawaasetu_admin");
      const savedRole = localStorage.getItem("dawaasetu_role") as UserRole;

      if (savedRole === "citizen" && citizenUser) {
        try {
          const u = JSON.parse(citizenUser);
          const authObj: AuthUser = { ...u, role: "citizen" };
          setCurrentUserState(authObj);
          setIsLoggedInState(true);
          setRoleState("citizen");
        } catch (e) {}
      } else if (savedRole === "shopkeeper" && storeUser) {
        try {
          const s = JSON.parse(storeUser);
          const authObj: AuthUser = { ...s, role: "shopkeeper" };
          setCurrentUserState(authObj);
          setIsLoggedInState(true);
          setRoleState("shopkeeper");
        } catch (e) {}
      } else if (savedRole === "admin" && adminUser) {
        try {
          const a = JSON.parse(adminUser);
          const authObj: AuthUser = { ...a, role: "admin" };
          setCurrentUserState(authObj);
          setIsLoggedInState(true);
          setRoleState("admin");
        } catch (e) {}
      }
    }

    // 3. Accessibility: Large Text
    const savedLargeText = localStorage.getItem("dawaasetu_large_text") === "true";
    if (savedLargeText) {
      setIsLargeTextState(true);
      document.documentElement.classList.add("large-text");
    }

    // 4. Accessibility: High Contrast
    const savedHighContrast = localStorage.getItem("dawaasetu_high_contrast") === "true";
    if (savedHighContrast) {
      setIsHighContrastState(true);
      document.documentElement.classList.add("high-contrast");
    }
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
    localStorage.setItem("dawaasetu_auth_user", JSON.stringify(user));
    localStorage.setItem("dawaasetu_role", user.role);
  };

  const logout = () => {
    setCurrentUserState(null);
    setIsLoggedInState(false);
    setRoleState("citizen");
    localStorage.removeItem("dawaasetu_auth_user");
    localStorage.removeItem("dawaasetu_user");
    localStorage.removeItem("dawaasetu_store");
    localStorage.removeItem("dawaasetu_admin");
    localStorage.removeItem("dawaasetu_role");
  };

  const toggleLargeText = () => {
    setIsLargeTextState((prev) => {
      const next = !prev;
      localStorage.setItem("dawaasetu_large_text", String(next));
      if (next) {
        document.documentElement.classList.add("large-text");
      } else {
        document.documentElement.classList.remove("large-text");
      }
      return next;
    });
  };

  const toggleHighContrast = () => {
    setIsHighContrastState((prev) => {
      const next = !prev;
      localStorage.setItem("dawaasetu_high_contrast", String(next));
      if (next) {
        document.documentElement.classList.add("high-contrast");
      } else {
        document.documentElement.classList.remove("high-contrast");
      }
      return next;
    });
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
        t,
        dict,
        isLargeText,
        toggleLargeText,
        isHighContrast,
        toggleHighContrast,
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
