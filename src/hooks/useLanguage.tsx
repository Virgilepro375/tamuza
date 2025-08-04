
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translations
import frTranslations from '../locales/fr.json';
import esTranslations from '../locales/es.json';

// Initialize i18next
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      fr: {
        translation: frTranslations
      },
      es: {
        translation: esTranslations
      }
    },
    fallbackLng: 'fr',
    debug: false,
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage']
    },
    interpolation: {
      escapeValue: false
    }
  });

interface LanguageContextType {
  language: string;
  changeLanguage: (lang: string) => void;
  setLanguage: (lang: string) => void; // Added this property
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const { i18n: i18nInstance, t } = useTranslation();
  const [language, setLanguage] = useState(i18nInstance.language || 'fr');

  const changeLanguage = (lang: string) => {
    i18nInstance.changeLanguage(lang);
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  // setLanguage is an alias for changeLanguage for backwards compatibility
  const setLanguageAlias = (lang: string) => {
    changeLanguage(lang);
  };

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage && savedLanguage !== language) {
      changeLanguage(savedLanguage);
    }
  }, []);

  const value = {
    language,
    changeLanguage,
    setLanguage: setLanguageAlias, // Added this property
    t
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
