import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { LANGUAGES, Language, getTranslations, Translations } from "@/lib/languages";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  tr: Translations;
  languages: Language[];
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("luxora-lang");
    return LANGUAGES.find((l) => l.code === saved) || LANGUAGES[0];
  });

  const tr = getTranslations(language.code);

  useEffect(() => {
    localStorage.setItem("luxora-lang", language.code);
    document.documentElement.dir = language.rtl ? "rtl" : "ltr";
    document.documentElement.lang = language.code;
  }, [language]);

  const setLanguage = (lang: Language) => setLanguageState(lang);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, tr, languages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be inside LanguageProvider");
  return ctx;
}
