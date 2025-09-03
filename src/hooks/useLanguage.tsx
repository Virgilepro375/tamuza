
import { useTranslation } from 'react-i18next';
import { useDefaultLanguage } from './useDefaultLanguage';
import { useEffect, useState } from 'react';

export const useLanguage = () => {
  const { t, i18n, ready } = useTranslation();
  const { defaultLanguage, isLoading: defaultLanguageLoading } = useDefaultLanguage();
  const [isI18nReady, setIsI18nReady] = useState(false);

  // Check if i18next is ready
  useEffect(() => {
    if (ready && i18n.isInitialized) {
      setIsI18nReady(true);
    }
  }, [ready, i18n.isInitialized]);

  // Appliquer la langue par défaut au chargement si aucune préférence utilisateur n'existe
  useEffect(() => {
    if (!defaultLanguageLoading && defaultLanguage && isI18nReady) {
      const storedLanguage = localStorage.getItem('language');
      if (!storedLanguage) {
        i18n.changeLanguage(defaultLanguage);
      }
    }
  }, [defaultLanguage, defaultLanguageLoading, i18n, isI18nReady]);

  const setLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return {
    t: isI18nReady ? t : (key: string) => key, // Return key if not ready
    language: i18n.language,
    setLanguage,
    defaultLanguage,
    isReady: isI18nReady
  };
};
