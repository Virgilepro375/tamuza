
import { useTranslation } from 'react-i18next';
import { useDefaultLanguage } from './useDefaultLanguage';
import { useEffect } from 'react';

export const useLanguage = () => {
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

  return {
    t,
    language: i18n.language,
    setLanguage,
    defaultLanguage
  };
};
