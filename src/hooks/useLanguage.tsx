
import { useLanguageContext } from '@/contexts/LanguageContext';

export const useLanguage = () => {
  return useLanguageContext();
};

// Exporter aussi le provider pour compatibilité
export { LanguageProvider } from '@/contexts/LanguageContext';
