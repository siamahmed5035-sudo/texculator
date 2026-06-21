"use client";

import { useSyncExternalStore, useCallback } from "react";
import {
  type Language,
  getTranslation,
  type Translation,
} from "@/lib/i18n/translations";

const STORAGE_KEY = "tcp:language";
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", cb);
  }
  return () => {
    listeners.delete(cb);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", cb);
    }
  };
}

function getSnapshot(): Language {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    return s === "bn" || s === "en" ? (s as Language) : "en";
  } catch {
    return "en";
  }
}

function getServerSnapshot(): Language {
  return "en";
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setLanguage = useCallback((lang: Language) => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
    notify();
  }, []);

  const t: Translation = getTranslation(language);

  return { language, setLanguage, t };
}
