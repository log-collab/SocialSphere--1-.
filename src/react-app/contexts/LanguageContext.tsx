import React, { createContext, useState, useContext, ReactNode } from 'react';
import en from '../locales/en.json';

interface Translations {
  [key: string]: string;
}

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string, vars?: { [key: string]: string | number }) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState('en');
  const [translations, setTranslations] = useState<Translations>(en);

  // In a real app, you'd load translations dynamically based on `language` state
  // For simplicity, we're just using English for now.
  const loadTranslations = async (lang: string) => {
    if (lang === 'en') {
      setTranslations(en);
    } else {
      // Fallback to English if translation not found
      setTranslations(en);
    }
  };

  const t = (key: string, vars?: { [key: string]: string | number }): string => {
    let translation = translations[key] || key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        translation = translation.replace(`{${k}}`, String(v));
      }
    }
    return translation;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};
