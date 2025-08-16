
import { useState, useEffect } from 'react';

export const useDefaultLanguage = () => {
  const [defaultLanguage, setDefaultLanguage] = useState<string>('fr');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // For now, just set the default language to 'fr' since platform_settings table doesn't exist
    // This can be updated when the platform_settings table is properly configured
    setDefaultLanguage('fr');
    setLoading(false);
  }, []);

  return { defaultLanguage, loading };
};
