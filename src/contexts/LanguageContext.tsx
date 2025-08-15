
import React, { createContext, useContext, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useDefaultLanguage } from '@/hooks/useDefaultLanguage';
import { useEffect } from 'react';

interface LanguageContextType {
  t: any;
  language: string;
  setLanguage: (lang: string) => void;
  defaultLanguage: string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const { t, i18n } = useTranslation();
  const { defaultLanguage, isLoading: defaultLanguageLoading } = useDefaultLanguage();

  // Appliquer la langue par défaut au chargement si aucune préférence utilisateur n'existe
  useEffect(() => {
    if (!defaultLanguageLoading && defaultLanguage) {
      const storedLanguage = localStorage.getItem('language');
      if (!storedLanguage) {
        i18n.changeLanguage(defaultLanguage);
      }
    }
  }, [defaultLanguage, defaultLanguageLoading, i18n]);

  const setLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return (
    <LanguageContext.Provider value={{
      t,
      language: i18n.language,
      setLanguage,
      defaultLanguage
    }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguageContext = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguageContext must be used within a LanguageProvider');
  }
  return context;
};
