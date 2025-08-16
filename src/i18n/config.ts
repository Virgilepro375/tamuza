
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: true,
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
    resources: {
      fr: {
        translation: {}
      },
      es: {
        translation: {}
      },
      en: {
        translation: {}
      }
    },
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
  });

// Fonction pour charger les traductions dynamiquement
const loadTranslations = async (language: string) => {
  try {
    const response = await fetch(`/locales/${language}/translation.json`);
    const translations = await response.json();
    i18n.addResourceBundle(language, 'translation', translations, true, true);
  } catch (error) {
    console.error(`Error loading translations for ${language}:`, error);
  }
};

// Charger les traductions pour toutes les langues
Promise.all([
  loadTranslations('fr'),
  loadTranslations('es'),
  loadTranslations('en')
]).then(() => {
  console.log('All translations loaded');
});

export default i18n;
