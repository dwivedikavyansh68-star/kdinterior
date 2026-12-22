"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { en } from "@/i18n/en";
import { hi } from "@/i18n/hi";

export type Locale = "en" | "hi";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
  t: typeof en;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: () => {},
  toggleLocale: () => {},
  t: en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("kd_locale");
      if (saved === "hi" || saved === "en") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    try {
      window.localStorage.setItem("kd_locale", next);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleLocale = () => setLocale(locale === "en" ? "hi" : "en");

  const t = (locale === "hi" ? hi : en) as unknown as typeof en;

  return (
    <LanguageContext.Provider value={{ locale, setLocale, toggleLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
