
import { useTranslation } from 'react-i18next';
import { useDefaultLanguage } from './useDefaultLanguage';
import { useEffect } from 'react';

export const useLanguage = () => {
  const { t, i18n } = useTranslation();
  const { defaultLanguage, isLoading: defaultLanguageLoading } = useDefaultLanguage();

  // Appliquer la langue par défaut au chargement si aucune préférence utilisateur n'existe
  useEffect(() => {
    if (!defaultLanguageLoading) {
      const storedLanguage = localStorage.getItem('language');
      // Force Spanish as default if no stored language or if stored language is not Spanish
      if (!storedLanguage || (defaultLanguage && storedLanguage !== defaultLanguage)) {
        const targetLanguage = defaultLanguage || 'es';
        i18n.changeLanguage(targetLanguage);
        localStorage.setItem('language', targetLanguage);
      }
    }
  }, [defaultLanguage, defaultLanguageLoading, i18n]);

  const setLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return {
    t,
    language: i18n.language,
    setLanguage,
    defaultLanguage
  };
};
