
import { useTranslation } from 'react-i18next';
import { useDefaultLanguage } from './useDefaultLanguage';
import '../i18n/config';

export const useLanguage = () => {
  const { i18n, t } = useTranslation();
  const { defaultLanguage } = useDefaultLanguage();

  const setLanguage = (lang: 'es' | 'fr' | 'en') => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return {
    t,
    language: i18n.language || defaultLanguage,
    setLanguage,
    defaultLanguage
  };
};

// Export a simple LanguageProvider that doesn't add extra functionality
// since the translation context is already handled by react-i18next
export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};
